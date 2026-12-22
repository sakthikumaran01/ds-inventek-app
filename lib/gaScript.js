/** The Google Analytics start-up script. Only for the server: importing it in a client component would ship it to every visitor. */
import { ASSISTANT_KEY, GA_ID } from "./analytics";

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
if(a&&sessionStorage.getItem('${ASSISTANT_KEY}')!==a){sessionStorage.setItem('${ASSISTANT_KEY}',a);gtag('event','ai_assistant_visit',{ai_assistant:a})}}catch(e){}})();`;
