/**
 * Server-side protections shared by the form API routes
 * (/api/contact, /api/enroll, /api/quotation, /api/careers).
 *
 * - escapeHtml / sanitizeFields: nothing a visitor types reaches an email's
 *   HTML unescaped, and every field is length-capped.
 * - isValidEmail: rejects anything that could be parsed as more than one
 *   recipient (commas, spaces, angle brackets).
 * - ownText: auto-replies go to an address the sender typed, so they only
 *   repeat text that is ours, never free text.
 * - readSubmission: body-size cap, JSON check, honeypot, per-IP rate limit.
 * - allowConfirmationTo: caps how many auto-replies one address can receive,
 *   so the forms cannot be used to flood a third party's inbox.
 *
 * The rate limiter is in-memory. On serverless hosting each instance has its
 * own memory, so it is a first line of defence, not a hard guarantee — pair
 * it with the host's firewall/rate-limit rules or a shared store if abuse
 * continues.
 */

import content from "@/data/content.json";

/** Hidden form field real visitors never see or fill in. */
export const HONEYPOT_FIELD = "hpField";

/** Shown when a submission arrives without the Privacy Policy box ticked. */
export const CONSENT_REQUIRED_MESSAGE =
  "Please tick the box to agree to our Privacy Policy before sending.";

const MAX_BODY_BYTES = 50_000;

const IP_LIMIT = 15; // submissions per form, per IP (a school shares one) ...
const IP_WINDOW_MS = 10 * 60 * 1000; // ... per 10 minutes
const RECIPIENT_LIMIT = 3; // auto-replies per email address ...
const RECIPIENT_WINDOW_MS = 60 * 60 * 1000; // ... per hour
const AUTO_REPLY_LIMIT = 100; // auto-replies in total per hour
const MAX_TRACKED_KEYS = 5000;

const HTML_ESCAPES = {
  "&": "&amp;",
  "<": "&lt;",
  ">": "&gt;",
  '"': "&quot;",
  "'": "&#39;",
};

export function escapeHtml(value) {
  return String(value ?? "").replace(/[&<>"']/g, (ch) => HTML_ESCAPES[ch]);
}

/**
 * Coerces a submitted value to a trimmed, length-capped string. Single-line
 * fields lose all control characters (including line breaks, which matter
 * for values that end up in a mail subject); multiline fields keep \n and \t.
 */
export function cleanText(value, { max = 200, multiline = false } = {}) {
  if (typeof value !== "string") return "";
  const normalised = value.replace(/\r\n?/g, "\n");
  const stripped = multiline
    ? normalised.replace(/[\u0000-\u0008\u000B-\u001F\u007F]/g, "")
    : normalised.replace(/[\u0000-\u001F\u007F]+/g, " ");
  return stripped.trim().slice(0, max);
}

/**
 * Cleans every field named in `spec` ({ field: { max, multiline } }).
 * Returns `raw` (for validation, mail headers and the `to` address) and
 * `html` (escaped, for interpolation into email markup).
 */
export function sanitizeFields(body, spec) {
  const raw = {};
  const html = {};
  for (const [field, options] of Object.entries(spec)) {
    raw[field] = cleanText(body?.[field], options);
    html[field] = escapeHtml(raw[field]);
  }
  return { raw, html };
}

export function isValidEmail(value) {
  return (
    typeof value === "string" &&
    value.length <= 254 &&
    /^[^\s@<>"',;:\\()[\]]+@[^\s@<>"',;:\\()[\]]+\.[^\s@<>"',;:\\()[\]]{2,}$/.test(value)
  );
}

/** Returns the URL only if it is a real http(s) link, otherwise "". */
export function safeHttpUrl(value) {
  try {
    const url = new URL(value);
    return url.protocol === "http:" || url.protocol === "https:" ? url.href : "";
  } catch {
    return "";
  }
}

/**
 * The submitted name if it looks like a person's name, otherwise "". Used
 * for the greeting in auto-replies, which go to an address the submitter
 * chose. So no sentences, and no web address: a dot always gets a space after
 * it ("S.Mukesh" becomes "S. Mukesh"), which breaks any link.
 */
export function displayName(name) {
  if (!/^[\p{L}\p{M}][\p{L}\p{M} .'’-]{0,39}$/u.test(name) || name.split(/\s+/).length > 5) return "";
  return name.replace(/\.(?=\S)/g, ". ");
}

/**
 * A submitted choice, ready for an auto-reply's HTML, if it is one of the
 * choices we offer; otherwise "". Someone can post any text to these routes
 * with someone else's address, so anything else must not be repeated there.
 */
export function ownText(value, choices) {
  return choices.includes(value) ? escapeHtml(value) : "";
}

export function jsonResponse(data, status = 200, headers) {
  return Response.json(data, { status, headers });
}

// ---------------------------------------------------------------------------
// Rate limiting
// ---------------------------------------------------------------------------

const buckets = new Map();

function prune(now) {
  for (const [key, timestamps] of buckets) {
    if (timestamps.every((t) => now - t >= RECIPIENT_WINDOW_MS)) buckets.delete(key);
  }
}

/** Records a hit for `key`; returns false once `limit` hits fall inside the window. */
export function takeRateLimitSlot(key, limit, windowMs, now = Date.now()) {
  const recent = (buckets.get(key) || []).filter((t) => now - t < windowMs);
  const allowed = recent.length < limit;
  if (allowed) recent.push(now);
  buckets.set(key, recent);
  if (buckets.size > MAX_TRACKED_KEYS) prune(now);
  return allowed;
}

/** Test helper. */
export function resetRateLimits() {
  buckets.clear();
}

function clientIp(request) {
  const forwarded = request.headers.get("x-forwarded-for");
  return (
    (forwarded && forwarded.split(",")[0].trim()) ||
    request.headers.get("x-real-ip") ||
    "unknown"
  );
}

/**
 * Whether an auto-reply may be sent to this address right now. When this
 * returns false the route still delivers the lead to the business inbox —
 * only the confirmation to the visitor-supplied address is skipped.
 */
export function allowConfirmationTo(email) {
  return (
    takeRateLimitSlot(`to:${email.toLowerCase()}`, RECIPIENT_LIMIT, RECIPIENT_WINDOW_MS) &&
    takeRateLimitSlot("to:everyone", AUTO_REPLY_LIMIT, RECIPIENT_WINDOW_MS)
  );
}

/**
 * Gatekeeper for a form POST. Returns `{ body }` when the submission may be
 * processed, or `{ response }` with the reply to send instead.
 */
export async function readSubmission(request, formName) {
  // Our own forms send JSON from our own pages. Anything else is another
  // website using its visitors' browsers to post here.
  if (!/^application\/json\b/i.test(request.headers.get("content-type") || "")) {
    return { response: jsonResponse({ error: "Invalid request" }, 415) };
  }
  if (request.headers.get("sec-fetch-site") === "cross-site") {
    return { response: jsonResponse({ error: "Invalid request" }, 403) };
  }

  const declaredLength = Number(request.headers.get("content-length") || 0);
  if (declaredLength > MAX_BODY_BYTES) {
    return { response: jsonResponse({ error: "Submission too large" }, 413) };
  }

  let body;
  try {
    const text = await request.text();
    if (text.length > MAX_BODY_BYTES) {
      return { response: jsonResponse({ error: "Submission too large" }, 413) };
    }
    body = JSON.parse(text);
  } catch {
    return { response: jsonResponse({ error: "Invalid request" }, 400) };
  }
  if (!body || typeof body !== "object" || Array.isArray(body)) {
    return { response: jsonResponse({ error: "Invalid request" }, 400) };
  }

  // Bots fill every field. Answer as if it worked so they don't adapt,
  // but send nothing.
  if (cleanText(body[HONEYPOT_FIELD])) {
    return { response: jsonResponse({ success: true }) };
  }

  // Every form asks the visitor (for enrolment, the parent or guardian) to
  // agree to the Privacy Policy. DPDP Act 2023: no consent, no processing.
  if (body.consent !== true) {
    return { response: jsonResponse({ error: CONSENT_REQUIRED_MESSAGE }, 400) };
  }

  if (!takeRateLimitSlot(`ip:${formName}:${clientIp(request)}`, IP_LIMIT, IP_WINDOW_MS)) {
    const message = `Too many requests. Please try again in a few minutes, or message us on WhatsApp at ${content.company.phone}.`;
    return {
      response: jsonResponse({ error: message, details: message }, 429, {
        "Retry-After": String(IP_WINDOW_MS / 1000),
      }),
    };
  }

  return { body };
}

/**
 * 500 reply for a failed send. The real cause is logged on the server and
 * only returned to the browser outside production.
 */
export function errorResponse(error, publicError) {
  if (process.env.NODE_ENV === "production") {
    return jsonResponse({ error: publicError }, 500);
  }

  if (!process.env.SMTP_PASSWORD || process.env.SMTP_PASSWORD === "your_app_password_here") {
    return jsonResponse(
      {
        error: "Email service not configured",
        details:
          "SMTP_PASSWORD is missing or not configured. Add the sending account's app password to .env.local (see EMAIL_SETUP.md).",
      },
      500
    );
  }

  if (error?.message?.includes("Invalid login")) {
    return jsonResponse(
      {
        error: "Email authentication failed",
        details: "The mail server rejected the login. Please verify SMTP_USER and SMTP_PASSWORD in .env.local",
      },
      500
    );
  }

  return jsonResponse(
    { error: publicError, details: error?.message || "Unknown error occurred" },
    500
  );
}
