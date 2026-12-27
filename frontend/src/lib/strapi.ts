/**
 * Strapi v5 data layer.
 *
 * Server-only. All fetches go through ISR (`next: { revalidate }`) so pages
 * are statically generated and revalidated in the background.
 */

import { CORRECTIVE_PUBLICATION, isCorrectedDocument, mergeCorrectedChronology } from "./publication-dates.ts";

const STRAPI_URL = process.env.STRAPI_URL ?? "http://localhost:1337";
const STRAPI_TOKEN = process.env.STRAPI_API_TOKEN ?? "";

/** Seconds between ISR revalidations. */
export const REVALIDATE = 300;

export interface StrapiAuthor {
  id: number;
  documentId: string;
  name: string;
  slug: string;
  role: string | null;
  bio: string | null;
  credentials: string | null;
}

export interface StrapiArticle {
  id: number;
  documentId: string;
  title: string;
  slug: string;
  excerpt: string | null;
  bodyMarkdown: string;
  metaTitle: string | null;
  metaDescription: string | null;
  focusKeyword: string | null;
  targetKeywords: string | null;
  seoScore: number | null;
  readabilityScore: number | null;
  status: "draft" | "in_review" | "published" | "rejected";
  publishedAt: string | null;
  updatedAt: string;
  createdAt: string;
  /** Byline. Null on articles created before the author content type existed. */
  author?: StrapiAuthor | null;
}

interface StrapiListResponse<T> {
  data: T[];
  meta: {
    pagination: { page: number; pageSize: number; pageCount: number; total: number };
  };
}

/**
 * Fetch from Strapi without silently deleting the site when the CMS is down.
 *
 * Production/Vercel builds fail closed: an unavailable or unauthorized CMS must
 * stop the deployment rather than generating a valid-looking site with zero
 * articles. Local developers can explicitly opt into the old empty-state
 * behavior with STRAPI_FAIL_SOFT=1 during development only.
 */
const ALLOW_EMPTY_STATE =
  process.env.STRAPI_FAIL_SOFT === "1" &&
  process.env.NODE_ENV !== "production" &&
  process.env.VERCEL !== "1";

async function strapiFetch<T>(path: string, revalidate = REVALIDATE): Promise<T | null> {
  try {
    const res = await fetch(`${STRAPI_URL}${path}`, {
      headers: {
        ...(STRAPI_TOKEN ? { Authorization: `Bearer ${STRAPI_TOKEN}` } : {}),
        "Content-Type": "application/json",
      },
      next: { revalidate },
    });
    if (!res.ok) {
      const message = `[strapi] ${path} -> ${res.status}`;
      if (!ALLOW_EMPTY_STATE) {
        throw new Error(`${message}; refusing to render an empty state`);
      }
      console.warn(`${message}; rendering empty state (STRAPI_FAIL_SOFT=1)`);
      return null;
    }
    return (await res.json()) as T;
  } catch (err) {
    if (!ALLOW_EMPTY_STATE) {
      if (err instanceof Error && err.message.includes("refusing to render an empty state")) {
        throw err;
      }
      throw new Error(`[strapi] ${path} unreachable; refusing to render an empty state`, {
        cause: err,
      });
    }
    console.warn(`[strapi] ${path} unreachable (${String(err)}); rendering empty state (STRAPI_FAIL_SOFT=1)`);
    return null;
  }
}

/** Fetch only the exact published correction row; never use draft or synthesize a missing row. */
async function getCorrectedPublishedArticle(): Promise<StrapiArticle | null> {
  const json = await strapiFetch<StrapiListResponse<StrapiArticle>>(
    `/api/articles?status=published&filters[status][$eq]=published&filters[documentId][$eq]=${encodeURIComponent(CORRECTIVE_PUBLICATION.documentId)}&pagination[pageSize]=2&populate=author`
  );
  if (!json) return null;
  if (json.data.length > 1 || (json.data[0] && !isCorrectedDocument(json.data[0]))) {
    throw new Error("corrected published article identity/status mismatch");
  }
  return json.data[0] ?? null;
}

const correctionExclusion = `filters[documentId][$ne]=${encodeURIComponent(CORRECTIVE_PUBLICATION.documentId)}`;

/** Published articles in original publication chronology, retaining existing 100 limit. */
export async function getPublishedArticles(): Promise<StrapiArticle[]> {
  const [json, correction] = await Promise.all([
    strapiFetch<StrapiListResponse<StrapiArticle>>(
      `/api/articles?status=published&filters[status][$eq]=published&${correctionExclusion}&sort=publishedAt:desc&pagination[pageSize]=100&populate=author`
    ),
    getCorrectedPublishedArticle(),
  ]);
  return mergeCorrectedChronology(json?.data ?? [], correction);
}

/** A single published article by slug, or null. */
export async function getArticleBySlug(slug: string): Promise<StrapiArticle | null> {
  const json = await strapiFetch<StrapiListResponse<StrapiArticle>>(
    `/api/articles?status=published&filters[slug][$eq]=${encodeURIComponent(
      slug
    )}&filters[status][$eq]=published&pagination[pageSize]=1&populate=author`
  );
  return json?.data[0] ?? null;
}

/** Every author, alphabetical — for the About page's team section. */
export async function getAuthors(): Promise<StrapiAuthor[]> {
  const json = await strapiFetch<StrapiListResponse<StrapiAuthor>>(
    `/api/authors?sort=name:asc&pagination[pageSize]=100`
  );
  return json?.data ?? [];
}

/** A single author by slug, or null. */
export async function getAuthorBySlug(slug: string): Promise<StrapiAuthor | null> {
  const json = await strapiFetch<StrapiListResponse<StrapiAuthor>>(
    `/api/authors?filters[slug][$eq]=${encodeURIComponent(slug)}&pagination[pageSize]=1`
  );
  return json?.data[0] ?? null;
}

/** An author's published articles, newest original publication first. */
export async function getArticlesByAuthor(documentId: string): Promise<StrapiArticle[]> {
  const [json, correction] = await Promise.all([
    strapiFetch<StrapiListResponse<StrapiArticle>>(
      `/api/articles?status=published&filters[author][documentId][$eq]=${encodeURIComponent(
        documentId
      )}&filters[status][$eq]=published&${correctionExclusion}&sort=publishedAt:desc&pagination[pageSize]=100&populate=author`
    ),
    getCorrectedPublishedArticle(),
  ]);
  return mergeCorrectedChronology(json?.data ?? [], correction?.author?.documentId === documentId ? correction : null);
}

/** Slugs of all published articles (for generateStaticParams). */
export async function getPublishedSlugs(): Promise<string[]> {
  const articles = await getPublishedArticles();
  return articles.map((a) => a.slug);
}

/** Estimated reading time in minutes from the markdown body. */
export function readingTimeMinutes(bodyMarkdown: string): number {
  const words = bodyMarkdown.trim().split(/\s+/).length;
  return Math.max(1, Math.round(words / 200));
}
