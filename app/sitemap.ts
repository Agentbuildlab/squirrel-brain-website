import type { MetadataRoute } from "next";
import { landingSlugs } from "@/lib/landing-pages";

const BASE = "https://squirrelbrainapp.com";
const UPDATED = "2026-12-17";

export default function sitemap(): MetadataRoute.Sitemap {
  const routes: { path: string; priority: number; lastModified?: string }[] = [
    { path: "", priority: 1.0, lastModified: UPDATED },
    { path: "/mcp", priority: 0.9, lastModified: UPDATED },
    { path: "/skills", priority: 0.85, lastModified: UPDATED },
    { path: "/work", priority: 0.8 },
    { path: "/family", priority: 0.8, lastModified: UPDATED },
    // SEO landing pages (long-tail intent)
    ...landingSlugs().map((slug) => ({ path: `/${slug}`, priority: 0.75, lastModified: UPDATED })),
    { path: "/ai-agent-calendar", priority: 0.85, lastModified: UPDATED },
    { path: "/calendar-ai-agents-can-update", priority: 0.75, lastModified: UPDATED },
    { path: "/calendar-mcp-server", priority: 0.75 },
    { path: "/give-ai-assistant-calendar-access-api-key", priority: 0.75, lastModified: UPDATED },
    { path: "/ai-agent-schedule-reminders-iphone", priority: 0.75, lastModified: UPDATED },
    { path: "/knowledge", priority: 0.9, lastModified: UPDATED },
    { path: "/iphone-reminders-you-cant-miss", priority: 0.75, lastModified: "2026-12-01" },
    { path: "/squirrel-brain-vs-reminder-call-apps", priority: 0.75, lastModified: UPDATED },
    { path: "/demos", priority: 0.7, lastModified: UPDATED },
    { path: "/pricing", priority: 0.7 },
    { path: "/mcp-docs", priority: 0.6, lastModified: UPDATED },
    { path: "/llms.txt", priority: 0.5 },
    { path: "/support", priority: 0.5 },
    { path: "/legal/privacy-policy", priority: 0.4, lastModified: UPDATED },
    { path: "/legal/terms-of-use", priority: 0.4, lastModified: UPDATED },
  ];
  // A real date (bump when content meaningfully changes). `new Date()` here
  // made every URL claim it changed "today" on every crawl, which search
  // engines learn to ignore — a static honest date is a stronger signal.
  const lastModified = new Date("2026-11-26");
  return routes.map((r) => ({
    url: `${BASE}${r.path}`,
    lastModified: r.lastModified ? new Date(r.lastModified) : lastModified,
    changeFrequency: "weekly",
    priority: r.priority,
  }));
}
