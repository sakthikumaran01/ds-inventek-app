/**
 * Google Analytics 4, switched on only when NEXT_PUBLIC_GA_ID is set
 * (e.g. "G-XXXXXXXXXX"). Without it nothing loads and trackEvent does
 * nothing, so local development and previews send no data.
 *
 * Events: generate_lead (a form was sent), whatsapp_click, call_click,
 * file_download, job_application, ai_assistant_visit, and the speed of the
 * page as LCP, INP and CLS. A visit that began in an AI assistant
 * carries `ai_assistant` on every one of them.
 */
export const GA_ID = process.env.NEXT_PUBLIC_GA_ID || "";

/** Where the visit's AI assistant is kept, by lib/gaScript.js. */
export const ASSISTANT_KEY = "ai_assistant";

/**
 * Records a conversion or interaction, e.g. trackEvent("generate_lead",
 * { form: "enroll" }). Never pass names, emails or phone numbers: GA must
 * not receive personal data (and the Privacy Policy says it doesn't).
 */
export function trackEvent(name, params = {}) {
  if (typeof window === "undefined" || typeof window.gtag !== "function") return;
  let assistant = null;
  try { assistant = window.sessionStorage.getItem(ASSISTANT_KEY); } catch { /* storage is blocked */ }
  window.gtag("event", name, assistant ? { ...params, ai_assistant: assistant } : params);
}

/** The event for a click on a WhatsApp or phone link, or null for any other link. */
export function contactEvent(link) {
  const href = link?.getAttribute("href") || "";
  const name = href.startsWith("tel:") ? "call_click" : /^https:\/\/wa\.me\//.test(href) ? "whatsapp_click" : null;
  return name && { name, params: { location: link.closest("[data-location]")?.dataset.location || "page", page: window.location.pathname } };
}

const loadedPage = typeof window === "undefined" ? "" : window.location.pathname;

/**
 * The event for a speed measurement of Next.js, or null for the ones we don't
 * use. Values are in ms; CLS is a small fraction, so it is sent × 1000. Browsers
 * report when the visitor leaves, perhaps some menu clicks later, so `page` is the
 * one that was measured: the first page, or in newer browsers each page.
 */
export function speedEvent({ name, value, id, rating, navigationURL }) {
  if (!["LCP", "INP", "CLS"].includes(name)) return null;
  return {
    name,
    params: {
      value: Math.round(name === "CLS" ? value * 1000 : value),
      metric_id: id, // tells repeated reports of one visit apart
      metric_rating: rating, // "good" | "needs-improvement" | "poor"
      page: navigationURL ? new URL(navigationURL, window.location.href).pathname : loadedPage,
      non_interaction: true,
    },
  };
}
