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

const ASSISTANT_KEY = "ai_assistant";

/**
 * The AI assistant a visit came from ("chatgpt", "gemini"…) or "". ChatGPT adds
 * utm_source=chatgpt.com to its links; the others show in the referrer.
 * Copied as text into the script in the page, so it must not use anything
 * from outside itself.
 */
export function assistantFrom(referrer, search) {
  const hosts = {
    "chatgpt.com": "chatgpt", "chat.openai.com": "chatgpt",
    "perplexity.ai": "perplexity",
    "gemini.google.com": "gemini",
    "claude.ai": "claude",
    "copilot.microsoft.com": "copilot",
    "chat.deepseek.com": "deepseek",
  };
  let host = "";
  try { host = new URL(referrer).hostname; } catch (e) { /* no referrer */ }
  const from = [new URLSearchParams(search).get("utm_source") || "", host].map((s) => s.toLowerCase().replace(/^www\./, ""));
  for (const name of from) if (Object.prototype.hasOwnProperty.call(hosts, name)) return hosts[name];
  return "";
}

/** Starts GA4 and records a visit that came from an AI assistant. */
export const GA_SCRIPT = `window.dataLayer=window.dataLayer||[];
function gtag(){dataLayer.push(arguments)}
gtag('js',new Date());
gtag('config',${JSON.stringify(GA_ID)},{allow_google_signals:false,allow_ad_personalization_signals:false});
(function(){try{var a=(${assistantFrom.toString()})(document.referrer,location.search);
if(a){sessionStorage.setItem('${ASSISTANT_KEY}',a);gtag('event','ai_assistant_visit',{ai_assistant:a})}}catch(e){}})();`;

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
  return name && { name, params: { location: link.dataset.location || "page", page: window.location.pathname } };
}
