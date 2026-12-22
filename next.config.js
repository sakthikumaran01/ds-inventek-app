/** @type {import('next').NextConfig} */

// Corporate proxy compatibility: allow self-signed certs in dev so
// next/font/google can download and cache fonts. NEVER set in production.
if (process.env.NODE_ENV !== "production") {
  process.env.NODE_TLS_REJECT_UNAUTHORIZED = "0";
}

const nextConfig = {
  reactStrictMode: true,
  swcMinify: true,
  images: {
    formats: ["image/avif", "image/webp"],
    // Converted photos are kept for 30 days. A changed photo needs a new file name.
    minimumCacheTTL: 60 * 60 * 24 * 30,
  },
  async headers() {
    return [
      {
        // Pictures served as they are (link previews, robot drawings, logo).
        // Next.js already caches its own hashed files for a year.
        source: "/:folder(images|og)/:file*",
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
