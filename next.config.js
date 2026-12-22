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
    // The usual small widths, plus 480 for the round Home photo on phones.
    imageSizes: [16, 32, 48, 64, 96, 128, 256, 384, 480],
    // Converted photos are kept for 30 days. A changed photo needs a new file name.
    minimumCacheTTL: 60 * 60 * 24 * 30,
    // Only this site's own pictures go through the converter.
    localPatterns: [{ pathname: "/images/**", search: "" }, { pathname: "/logo.png", search: "" }],
  },
  async headers() {
    return [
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
