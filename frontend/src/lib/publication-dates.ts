/** Bounded temporary registry: production authority still only covers budgeting.
 * This is a display/ordering policy, not a claim that CMS publishedAt is immutable.
 * Keep the raw Strapi timestamp intact. Other documents use existing dates.
 */
export const CORRECTIVE_PUBLICATION = Object.freeze({
  documentId: "y8baiyzxt444xl3z1fyk3jdm",
  slug: "budgeting-apps-for-digital-nomads",
  originalPublishedAt: "2026-10-04T10:00:21.000Z",
} as const);

export interface OriginalDateRecord {
  readonly documentId:string;
  readonly slug:string;
  readonly originalPublishedAt:string;
}
// STAGING ONLY: five additional exact original-date identities; requires separately approved frontend rollout.
export const CORRECTIVE_PUBLICATIONS: readonly OriginalDateRecord[] = Object.freeze([
  CORRECTIVE_PUBLICATION,
  Object.freeze({"documentId":"f7kvh6fupdv4wob9svido1vm","slug":"14-travel-hacks-that-ll-save-you-money","originalPublishedAt":"2026-10-10T10:00:27.000Z"}),
  Object.freeze({"documentId":"pzkbhx7aei5fahr7vvvubyvs","slug":"best-coworking-spaces-for-digital-nomads","originalPublishedAt":"2026-10-02T10:00:35.000Z"}),
  Object.freeze({"documentId":"oxrex5hi3gm4ew9nk2n10tez","slug":"coffee-shop-work-etiquette-digital-nomads","originalPublishedAt":"2026-10-01T12:19:45.000Z"}),
  Object.freeze({"documentId":"pbjzcfrjac2p5677j46118o6","slug":"remote-job-boards-guide","originalPublishedAt":"2026-11-17T11:00:22.488Z"}),
  Object.freeze({"documentId":"uxlnaq9g6qdk94e1cdkcw0qt","slug":"budget-airline-baggage-fees","originalPublishedAt":"2026-11-27T11:01:08.591Z"})
]);
export const MAX_CORRECTIVE_PUBLICATIONS = 6; // existing pilot + at most one separately approved five-article batch
export function validateRegistry(records: readonly OriginalDateRecord[]) {
  if (!records.length || records.length>MAX_CORRECTIVE_PUBLICATIONS) throw new Error("registry bound");
  const ids = new Set<string>(), slugs = new Set<string>();
  for (const r of records) {
    if (!/^[a-z0-9]+$/.test(r.documentId) || !/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(r.slug) ||
      !Number.isFinite(Date.parse(r.originalPublishedAt)) ||
      new Date(r.originalPublishedAt).toISOString()!==r.originalPublishedAt ||
      ids.has(r.documentId) || slugs.has(r.slug)) throw new Error("invalid/duplicate registry identity/date");
    ids.add(r.documentId); slugs.add(r.slug);
  }
  return records;
}
validateRegistry(CORRECTIVE_PUBLICATIONS);

interface DateRecord {
  documentId: string;
  slug: string;
  status: string;
  publishedAt: string | null;
  updatedAt: string;
  createdAt: string;
}
export function findCorrectedDocument(article: DateRecord, records: readonly OriginalDateRecord[]=CORRECTIVE_PUBLICATIONS) {
  return records.find(r=>r.documentId===article.documentId && r.slug===article.slug &&
    article.status==="published" && article.publishedAt!==null);
}
export function isCorrectedDocument(article: DateRecord, records: readonly OriginalDateRecord[]=CORRECTIVE_PUBLICATIONS): boolean {
  return !!findCorrectedDocument(article, records);
}
export function originalPublicationDate(article: DateRecord, records: readonly OriginalDateRecord[]=CORRECTIVE_PUBLICATIONS): string | null {
  return findCorrectedDocument(article,records)?.originalPublishedAt ?? article.publishedAt;
}
export function publicDateFields(article: DateRecord) {
  return {
    published: originalPublicationDate(article),
    modified: article.updatedAt,
    showSeparateDates: isCorrectedDocument(article),
  };
}
export function registryFilter(operator:"in"|"notIn",records:readonly OriginalDateRecord[]=CORRECTIVE_PUBLICATIONS):string {
  return validateRegistry(records).map((r,i)=>`filters[documentId][$${operator}][${i}]=${encodeURIComponent(r.documentId)}`).join("&");
}
export function validateCorrectionRows<T extends DateRecord>(rows:readonly T[],records:readonly OriginalDateRecord[]=CORRECTIVE_PUBLICATIONS): T[] {
  validateRegistry(records);
  const seen=new Set<string>();
  for(const r of rows){
    if(!isCorrectedDocument(r,records)||seen.has(r.documentId))throw new Error("corrected published article identity/status mismatch");
    seen.add(r.documentId);
  }
  return [...rows];
}
/** Fetch ordinary 100 independently and add verified exact published corrections, then sort/slice.
 * No fabrication on absent published rows, no duplicate identity, preserves other article cap.
 */
export function mergeCorrectedChronology<T extends DateRecord>(
  ordinary: readonly T[], correction: readonly T[], limit = 100,
  records: readonly OriginalDateRecord[]=CORRECTIVE_PUBLICATIONS,
): T[] {
  const excluded=new Set(validateRegistry(records).map(r=>r.documentId));
  if (ordinary.some(a=>excluded.has(a.documentId))) throw new Error("expected corrected document exclusion; refusing ambiguous list");
  const valid=validateCorrectionRows(correction,records);
  const date=(r:T)=>Date.parse(originalPublicationDate(r,records)??"")||0;
  return [...ordinary,...valid].sort((a,b)=>date(b)-date(a)).slice(0,limit);
}
