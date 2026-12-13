import type { MetadataRoute } from "next";
import { SITE_URL } from "@/server/data";

const AI_BOTS = ["OAI-SearchBot", "GPTBot", "ChatGPT-User", "ClaudeBot", "Claude-SearchBot", "Claude-User", "PerplexityBot", "Perplexity-User", "Google-Extended", "Applebot-Extended"];
export default function robots(): MetadataRoute.Robots {
  return { rules: [{ userAgent: "*", allow: "/", disallow: ["/api/health"] }, ...AI_BOTS.map((userAgent) => ({ userAgent, allow: "/" }))], sitemap: SITE_URL + "/sitemap.xml" };
}
