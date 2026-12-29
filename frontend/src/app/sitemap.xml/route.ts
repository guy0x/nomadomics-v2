import { NextResponse } from "next/server";
import { getAuthors, getPublishedArticles } from "@/lib/strapi";
import { CATEGORIES } from "@/lib/categories";
import { buildSitemapXml } from "@/lib/sitemapXml";

/**
 * Keep sitemap origin generation fresh and delegate bounded response caching
 * to Vercel CDN only. Do not share Next static ISR or cached fetches on this
 * route: a deployment-time sitemap was still served with 33-hour Age even
 * though other surfaces and native article data had refreshed.
 * Feed, article routes, and their existing ISR settings remain unchanged.
 */
export const dynamic = "force-dynamic";

const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000";

export async function GET() {
  const [articles, authors] = await Promise.all([getPublishedArticles(0), getAuthors(0)]);

  const entries = [
    { url: SITE_URL, changeFrequency: "daily" as const, priority: 1 },
    { url: `${SITE_URL}/editorial`, changeFrequency: "monthly" as const, priority: 0.3 },
    { url: `${SITE_URL}/privacy`, changeFrequency: "yearly" as const, priority: 0.3 },
    { url: `${SITE_URL}/case-study/nomadomics`, changeFrequency: "monthly" as const, priority: 0.5 },
    ...CATEGORIES.map((c) => ({
      url: `${SITE_URL}/category/${c.slug}`,
      changeFrequency: "weekly" as const,
      priority: 0.6,
    })),
    ...authors.map((a) => ({
      url: `${SITE_URL}/author/${a.slug}`,
      changeFrequency: "monthly" as const,
      priority: 0.5,
    })),
    ...articles.map((a) => ({
      url: `${SITE_URL}/${a.slug}`,
      lastModified: a.updatedAt,
      changeFrequency: "weekly" as const,
      priority: 0.8,
    })),
  ];

  return new NextResponse(buildSitemapXml(entries), {
    headers: {
      "Content-Type": "application/xml; charset=utf-8",
      "Cache-Control": "public, max-age=0, must-revalidate",
      "Vercel-CDN-Cache-Control": "max-age=300, stale-while-revalidate=300",
    },
  });
}
