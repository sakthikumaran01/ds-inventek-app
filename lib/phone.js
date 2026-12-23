/**
 * The usual ways of writing an Indian mobile number: 9876543210,
 * 98765 43210, 98765-43210, +91 98765 43210, 098765 43210.
 */

/** For the `pattern` of a phone field. */
export const MOBILE_PATTERN = String.raw`\s*(\+?91|0)?[\s\-]*[6-9]([\s\-]*[0-9]){9}\s*`;

/** Shown by the browser when the number doesn't fit. */
export const MOBILE_HINT = "10-digit Indian mobile number, for example 98765 43210";

/** The 10 digits, or "" when it is not an Indian mobile number. */
export function indianMobile(value) {
  const digits = String(value ?? "").replace(/[\s-]/g, "").replace(/^(\+?91|0)(?=\d{10}$)/, "");
  return /^[6-9]\d{9}$/.test(digits) ? digits : "";
}
