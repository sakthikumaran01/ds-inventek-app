/**
 * Shared utility functions for DS Inventek webapp.
 */
import content from "@/data/content.json";

/**
 * Shown to visitors when a form can't be sent (mail server down, network
 * lost). Gives them another way to reach us instead of a technical error.
 */
export const FORM_FAILURE_MESSAGE = `We couldn't send this just now. What you typed is still here. Please try again in a few minutes, or message us on WhatsApp at ${content.company.phone}.`;

/** When no answer came at all: the message may still have arrived. */
export const FORM_NO_ANSWER_MESSAGE = `We got no answer from our server, so we can't tell if this arrived. What you typed is still here. Please message us on WhatsApp at ${content.company.phone}, or try again.`;

export const WHATSAPP_NUMBER = content.company.whatsappNumber;

/**
 * The message a visitor should see for a failed form submission.
 * 4xx errors from our API (missing field, invalid email, too many attempts)
 * are written for visitors; anything else (5xx, network failure) is a server
 * problem they can't fix, so they get the friendly fallback.
 */
export function getSubmissionErrorMessage(status, data) {
  if (status >= 400 && status < 500 && typeof data?.error === "string") return data.error;
  return FORM_FAILURE_MESSAGE;
}

/**
 * Canonical production origin (no trailing slash). Single source of truth
 * for metadataBase, canonical URLs, sitemap/robots, and JSON-LD — override
 * via NEXT_PUBLIC_SITE_URL once a deployment's real domain differs.
 */
export const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL || "https://www.dsinventek.com";

/**
 * Splits a newline-separated string into an array of lines.
 * Used for multi-line section titles stored in content.json.
 * @param {string} title
 * @returns {string[]}
 */
export function splitTitle(title) {
  return title.split("\n");
}

/**
 * Replaces the {year} placeholder in a string with the current full year.
 * @param {string} template
 * @returns {string}
 */
export function withCurrentYear(template) {
  return template.replace("{year}", new Date().getFullYear());
}

/**
 * Strips the course sub-title after " – " or " & " for compact display.
 * e.g. "Basic Electronics & Robotics Foundation" → "Basic Electronics"
 * @param {string} name
 * @returns {string}
 */
export function shortenCourseName(name) {
  return name.replace(/ – .*/, "").replace(/ & .*/, "");
}

/**
 * Derives a CSS level class name ("levelBeginner" | "levelIntermediate" | "levelAdvanced")
 * from a level string such as "Level 1" or "Level 2".
 * @param {string} level
 * @returns {"levelBeginner"|"levelIntermediate"|"levelAdvanced"}
 */
export function getLevelClass(level = "") {
  const l = level.toLowerCase();
  if (l.includes("1") || l.includes("beginner")) return "levelBeginner";
  if (l.includes("2") || l.includes("intermediate")) return "levelIntermediate";
  return "levelAdvanced";
}

/**
 * Level number (1, 2 or 3) from a level string such as "Level 2" or
 * "Intermediate". Drives the level badge colour and icon everywhere.
 * @param {string} level
 * @returns {1|2|3}
 */
export function getLevelNumber(level = "") {
  const l = level.toLowerCase();
  if (l.includes("1") || l.includes("beginner") || l.includes("foundation")) return 1;
  if (l.includes("2") || l.includes("intermediate")) return 2;
  return 3;
}

/** Global CSS class ("level-1" | "level-2" | "level-3") for a level badge. */
export function getLevelBadgeClass(level) {
  return `level-${getLevelNumber(level)}`;
}

/**
 * Icon name for a level, matching the learning-path stages:
 * Foundation (sprout) → Smart Systems (chip) → Autonomous Intelligence (rocket).
 */
export function getLevelIconName(level) {
  return ["sprout", "cpu", "rocket"][getLevelNumber(level) - 1];
}

/**
 * Testimonials that may be shown on the site. A quote appears only once
 * the named person has approved the wording in writing, recorded as
 * `"approved": true` in content.json. Drafts stay hidden.
 * @param {Array<{approved?: boolean}>} list
 */
export function getPublishedTestimonials(list = []) {
  return list.filter((t) => t?.approved === true);
}

/**
 * The line under a testimonial's name: an explicit `meta` (e.g. "Parent ·
 * Founder, HCL GUVI"), else "Role, School", else "City · Program".
 */
export function getTestimonialMeta(t) {
  if (t.meta) return t.meta;
  if (t.role || t.school) return [t.role, t.school].filter(Boolean).join(", ");
  return [t.city, t.program].filter(Boolean).join(" · ");
}
