import type { MetadataRoute } from "next";
import { SITE_URL } from "@/lib/site";

// Private areas: the admin panel and the API behind it. The site has no
// search/filter URLs, previews or course player, so nothing else needs blocking.
const PRIVATE_PATHS = ["/api/", "/admin"];

// Search and AI crawlers we welcome by name. A crawler that matches its own
// rule ignores the "*" rule, so each one repeats the private paths.
const NAMED_CRAWLERS = [
  "Googlebot",
  "Bingbot",
  "Google-Extended",
  "GPTBot",
  "OAI-SearchBot",
  "ChatGPT-User",
  "PerplexityBot",
  "ClaudeBot",
  "Claude-SearchBot",
  "Applebot-Extended",
];

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      { userAgent: "*", allow: "/", disallow: PRIVATE_PATHS },
      ...NAMED_CRAWLERS.map((userAgent) => ({ userAgent, allow: "/", disallow: PRIVATE_PATHS })),
    ],
    sitemap: `${SITE_URL}/sitemap.xml`,
    host: SITE_URL,
  };
}
