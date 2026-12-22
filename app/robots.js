import { SITE_URL } from "@/lib/utils";

// AI retrieval/citation bots explicitly allowed alongside standard search
// crawlers, per the site's AI-search-visibility strategy.
const AI_BOTS = [
  "OAI-SearchBot",
  "ChatGPT-User",
  "GPTBot",
  "Claude-SearchBot",
  "Claude-User",
  "ClaudeBot",
  "PerplexityBot",
  "Perplexity-User",
  "Google-Extended",
];

export default function robots() {
  return {
    rules: [
      {
        userAgent: "*",
        allow: "/",
        disallow: "/api/",
      },
      ...AI_BOTS.map((userAgent) => ({
        userAgent,
        allow: "/",
        // A crawler with a group of its own ignores the "*" group.
        disallow: "/api/",
      })),
    ],
    sitemap: `${SITE_URL}/sitemap.xml`,
  };
}
