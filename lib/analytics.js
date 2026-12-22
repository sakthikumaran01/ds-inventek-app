/**
 * Google Analytics 4, switched on only when NEXT_PUBLIC_GA_ID is set
 * (e.g. "G-XXXXXXXXXX"). Without it nothing loads and trackEvent does
 * nothing, so local development and previews send no data.
 *
 * Events: generate_lead (a form was sent), whatsapp_click, call_click,
 * file_download, ai_assistant_visit. A visit that began in an AI assistant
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
