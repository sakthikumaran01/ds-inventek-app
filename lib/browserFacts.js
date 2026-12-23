/**
 * The few facts that code running in the browser needs. They are typed here
 * because importing data/content.json would send all the website's text (17 KB
 * compressed) to every visitor a second time.
 * lib/__tests__/browserFacts.test.js fails when they differ from content.json.
 */
export const PHONE = "+91 98946 64933";
export const WHATSAPP_NUMBER = "919894664933";

/** "Grade 4" … "Grade 12", for the enquiry forms. */
export const GRADE_OPTIONS = Array.from({ length: 9 }, (_, i) => `Grade ${4 + i}`);

/** Hidden form field real visitors never see or fill in (lib/formSecurity.js). */
export const HONEYPOT_FIELD = "hpField";
