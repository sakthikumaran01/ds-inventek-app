/**
 * Google Analytics 4, switched on only when NEXT_PUBLIC_GA_ID is set
 * (e.g. "G-XXXXXXXXXX"). Without it nothing loads and trackEvent does
 * nothing, so local development and previews send no data.
 */
export const GA_ID = process.env.NEXT_PUBLIC_GA_ID || "";

/**
 * Records a conversion or interaction, e.g. trackEvent("generate_lead",
 * { form: "enroll" }). Never pass names, emails or phone numbers: GA must
 * not receive personal data (and the Privacy Policy says it doesn't).
 */
export function trackEvent(name, params = {}) {
  if (typeof window === "undefined" || typeof window.gtag !== "function") return;
  window.gtag("event", name, params);
}
