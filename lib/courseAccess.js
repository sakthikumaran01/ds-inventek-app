/**
 * Course-curriculum access: a visitor fills the short lead form once, and the
 * server sets a signed, httpOnly cookie that unlocks every course's full
 * curriculum and PDF download for ACCESS_DAYS.
 *
 * The cookie is an HMAC-signed expiry timestamp, so it can't be forged
 * without COURSE_ACCESS_SECRET. Set that variable in production; the
 * development fallback is not secret.
 */
import crypto from "node:crypto";

export const ACCESS_COOKIE = "dsi_course_access";
export const ACCESS_DAYS = 180;

function secret() {
  if (process.env.COURSE_ACCESS_SECRET) return process.env.COURSE_ACCESS_SECRET;
  // Forgotten on the live site: use another secret that must be set there anyway.
  if (process.env.SMTP_PASSWORD) {
    return crypto.createHmac("sha256", process.env.SMTP_PASSWORD).update("course-access").digest("hex");
  }
  if (process.env.NODE_ENV === "production") {
    console.warn("COURSE_ACCESS_SECRET is not set: course-access cookies use an insecure fallback key.");
  }
  return "dev-only-course-access-secret";
}

function sign(payload) {
  return crypto.createHmac("sha256", secret()).update(payload).digest("base64url");
}

export function createAccessToken(now = Date.now()) {
  const expires = String(now + ACCESS_DAYS * 24 * 60 * 60 * 1000);
  return `${expires}.${sign(expires)}`;
}

export function isValidAccessToken(token, now = Date.now()) {
  if (typeof token !== "string") return false;
  const [expires, signature] = token.split(".");
  if (!expires || !signature || !/^\d+$/.test(expires)) return false;
  const expected = sign(expires);
  const a = Buffer.from(signature);
  const b = Buffer.from(expected);
  if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) return false;
  return Number(expires) > now;
}

export function accessCookieHeader(token) {
  const secure = process.env.NODE_ENV === "production" ? "; Secure" : "";
  return `${ACCESS_COOKIE}=${token}; Path=/; Max-Age=${ACCESS_DAYS * 24 * 60 * 60}; HttpOnly; SameSite=Lax${secure}`;
}

export function readAccessCookie(request) {
  const header = request.headers.get("cookie") || "";
  const match = header.split(/;\s*/).find((part) => part.startsWith(`${ACCESS_COOKIE}=`));
  return match ? match.slice(ACCESS_COOKIE.length + 1) : null;
}
