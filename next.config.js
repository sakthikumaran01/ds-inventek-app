/** @type {import('next').NextConfig} */

// Corporate proxy compatibility: allow self-signed certs in dev so
// next/font/google can download and cache fonts. NEVER set in production.
if (process.env.NODE_ENV !== "production") {
  process.env.NODE_TLS_REJECT_UNAUTHORIZED = "0";
}

const production = process.env.NODE_ENV === "production";

// What a page may load. The pages are built ahead of time, so the small scripts
// Next.js writes into them cannot carry a one-time code: 'unsafe-inline' stays,
// and this list mainly stops other sites' scripts, frames and form targets.
// Google's addresses are for Analytics (components/analytics/Analytics.jsx).
const contentSecurityPolicy = Object.entries({
  "default-src": "'self'",
  "script-src": "'self' 'unsafe-inline' https://www.googletagmanager.com",
  "style-src": "'self' 'unsafe-inline'",
  "img-src": "'self' data: https://*.google-analytics.com https://www.googletagmanager.com",
  "font-src": "'self'",
  "connect-src": "'self' https://*.google-analytics.com https://*.analytics.google.com https://www.googletagmanager.com",
  "frame-src": "'none'",
  "object-src": "'none'",
  "base-uri": "'self'",
  "form-action": "'self'",
  "frame-ancestors": "'self'",
}).map(([directive, sources]) => `${directive} ${sources}`).join("; ");

const securityHeaders = {
  "X-Content-Type-Options": "nosniff",
  "X-Frame-Options": "SAMEORIGIN",
  "Referrer-Policy": "strict-origin-when-cross-origin",
  "Permissions-Policy": "camera=(), microphone=(), geolocation=(), payment=(), usb=(), browsing-topics=()",
  // `next dev` needs eval, and plain http on other addresses.
  ...(production && {
    "Content-Security-Policy": contentSecurityPolicy,
    "Strict-Transport-Security": "max-age=63072000", // the same as Vercel sends
  }),
  // Test copies of the site on the host must stay out of search results.
  ...(process.env.VERCEL_ENV && process.env.VERCEL_ENV !== "production" && { "X-Robots-Tag": "noindex" }),
};

const asHeaders = (list) => Object.entries(list).map(([key, value]) => ({ key, value }));

const nextConfig = {
  poweredByHeader: false,
  reactStrictMode: true,
  swcMinify: true,
  images: {
    formats: ["image/avif", "image/webp"],
    // The usual small widths, plus 480 for the round Home photo on phones.
    imageSizes: [16, 32, 48, 64, 96, 128, 256, 384, 480],
    // Converted photos are kept for 30 days. A changed photo needs a new file name.
    minimumCacheTTL: 60 * 60 * 24 * 30,
    // Only this site's own pictures go through the converter.
    localPatterns: [{ pathname: "/images/**", search: "" }, { pathname: "/logo.png", search: "" }],
  },
  async headers() {
    return [
      { source: "/:path*", headers: asHeaders(securityHeaders) },
      // Not pages: keep the form addresses and PDFs out of search results.
      { source: "/api/:path*", headers: asHeaders({ "X-Robots-Tag": "noindex" }) },
      {
        // Pictures served as they are (the robot drawings). A changed one needs
        // a new file name. Next.js already caches its own hashed files for a year.
        source: "/images/:file*",
        headers: [{ key: "Cache-Control", value: "public, max-age=2592000, stale-while-revalidate=86400" }],
      },
    ];
  },
  async redirects() {
    return [
      // The old "Gyro Bot" course is now the Balance Bot specialist pathway.
      { source: "/courses/gyro-bot", destination: "/courses/balance-bot", permanent: true },
      // Stage 3 is now Advanced Robotics.
      { source: "/courses/competitor", destination: "/courses/advanced-robotics", permanent: true },
      // The Faculty Certification Program was discontinued (Dec 2026). Teacher
      // training is now part of the school curriculum service.
      { source: "/services/trainer-certification", destination: "/services/edutech-curriculum", permanent: true },
    ];
  },
};

// `npm run analyze` writes a size report of every bundle to .next/analyze.
module.exports = process.env.ANALYZE
  ? require("@next/bundle-analyzer")({ enabled: true, openAnalyzer: false, analyzerMode: "json" })(nextConfig)
  : nextConfig;
