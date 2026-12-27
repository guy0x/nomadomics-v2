/** Audited, immutable original-date override for the one authorized correction candidate.
 * This is a display/ordering policy, not a claim that CMS publishedAt is immutable.
 * Keep the raw Strapi timestamp intact. Other documents use existing dates.
 */
export const CORRECTIVE_PUBLICATION = Object.freeze({
  documentId: "y8baiyzxt444xl3z1fyk3jdm",
  slug: "budgeting-apps-for-digital-nomads",
  originalPublishedAt: "2026-10-04T10:00:21.000Z",
} as const);

interface DateRecord {
  documentId: string;
  slug: string;
  status: string;
  publishedAt: string | null;
  updatedAt: string;
  createdAt: string;
}
export function isCorrectedDocument(article: DateRecord): boolean {
  return article.documentId === CORRECTIVE_PUBLICATION.documentId &&
    article.slug === CORRECTIVE_PUBLICATION.slug &&
    article.status === "published" && article.publishedAt !== null;
}
export function originalPublicationDate(article: DateRecord): string | null {
  return isCorrectedDocument(article) ? CORRECTIVE_PUBLICATION.originalPublishedAt : article.publishedAt;
}
export function publicDateFields(article: DateRecord) {
  return {
    published: originalPublicationDate(article),
    modified: article.updatedAt,
    showSeparateDates: isCorrectedDocument(article),
  };
}
/**
 * The ordinary page is fetched excluding the exact corrected document. Append
 * its independent verified published row, then sort and slice to the original
 * cap. This prevents a re-stamp from displacing the previously 100th record.
 */
export function mergeCorrectedChronology<T extends DateRecord>(
  ordinary: readonly T[], correction: T | null, limit = 100,
): T[] {
  if (ordinary.some(a=>a.documentId===CORRECTIVE_PUBLICATION.documentId)) {
    throw new Error("expected corrected document exclusion; refusing ambiguous list");
  }
  if (correction && !isCorrectedDocument(correction)) {
    throw new Error("corrected document identity/status mismatch");
  }
  const date = (r:T) => Date.parse(originalPublicationDate(r) ?? "") || 0;
  return [...ordinary, ...(correction ? [correction] : [])]
    .sort((a,b)=>date(b)-date(a)).slice(0,limit);
}
