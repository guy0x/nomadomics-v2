/** Bounded temporary registry: existing six dates plus 19 verified prospective origins, staged only.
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
// Preserve the exact six date-display behaviors already approved in production.
const EXISTING_PUBLICATIONS: readonly OriginalDateRecord[] = Object.freeze([
  CORRECTIVE_PUBLICATION,
  Object.freeze({"documentId":"f7kvh6fupdv4wob9svido1vm","slug":"14-travel-hacks-that-ll-save-you-money","originalPublishedAt":"2026-10-10T10:00:27.000Z"}),
  Object.freeze({"documentId":"pzkbhx7aei5fahr7vvvubyvs","slug":"best-coworking-spaces-for-digital-nomads","originalPublishedAt":"2026-10-02T10:00:35.000Z"}),
  Object.freeze({"documentId":"oxrex5hi3gm4ew9nk2n10tez","slug":"coffee-shop-work-etiquette-digital-nomads","originalPublishedAt":"2026-10-01T12:19:45.000Z"}),
  Object.freeze({"documentId":"pbjzcfrjac2p5677j46118o6","slug":"remote-job-boards-guide","originalPublishedAt":"2026-11-17T11:00:22.488Z"}),
  Object.freeze({"documentId":"uxlnaq9g6qdk94e1cdkcw0qt","slug":"budget-airline-baggage-fees","originalPublishedAt":"2026-11-27T11:01:08.591Z"})
]);
// Prospective origins are immutable audited evidence, not authorization to correct content.
export const CORRECTIVE_PUBLICATIONS: readonly OriginalDateRecord[] = Object.freeze([
  ...EXISTING_PUBLICATIONS,
  Object.freeze({"documentId":"tglzzrlymx74yv43uo8f4fmb","slug":"data-backup-strategy-digital-nomads","originalPublishedAt":"2026-12-27T09:50:27.531Z"}),
  Object.freeze({"documentId":"kxen6pyo3patu82dvv5583wl","slug":"peo-vs-eor-for-digital-nomads","originalPublishedAt":"2026-12-21T11:01:12.383Z"}),
  Object.freeze({"documentId":"cb4ph1h7294iilb4ujk0fmc2","slug":"cost-of-living-bangkok-digital-nomads","originalPublishedAt":"2026-12-18T11:01:05.625Z"}),
  Object.freeze({"documentId":"s023f31p8mpgj11dshurm93m","slug":"manage-files-offline-on-travel-days","originalPublishedAt":"2026-12-13T11:00:55.475Z"}),
  Object.freeze({"documentId":"x8fq61103dh10hiizvqt0zb7","slug":"europe-night-trains-guide","originalPublishedAt":"2026-12-10T11:00:43.003Z"}),
  Object.freeze({"documentId":"fjo9r85r2sc7xpth1a7jwiqc","slug":"phone-tethering-vs-portable-hotspot","originalPublishedAt":"2026-12-09T11:00:53.941Z"}),
  Object.freeze({"documentId":"xxu8zzrqwowupp06s8d1ugp2","slug":"round-the-world-ticket-guide","originalPublishedAt":"2026-11-30T11:00:46.285Z"}),
  Object.freeze({"documentId":"rhd5tx4csh0hnz9xll7l53ba","slug":"work-exchange-programs-abroad","originalPublishedAt":"2026-11-20T11:00:16.127Z"}),
  Object.freeze({"documentId":"nrhg3uu97c5dc4h0nbxmvgmq","slug":"cost-of-living-da-nang-digital-nomads","originalPublishedAt":"2026-11-18T11:00:12.254Z"}),
  Object.freeze({"documentId":"i1tczkryk01zllpszt0k56d2","slug":"managing-chronic-conditions-while-living-abroad","originalPublishedAt":"2026-11-02T11:00:51.443Z"}),
  Object.freeze({"documentId":"h7e054gw9x616lf9hmxayw0l","slug":"satellite-messaging-in-remote-areas","originalPublishedAt":"2026-10-29T11:01:03.859Z"}),
  Object.freeze({"documentId":"n0u3kmjo3t50uayfqt6dx4ox","slug":"long-stay-travel-gear-essentials","originalPublishedAt":"2026-10-27T11:00:47.760Z"}),
  Object.freeze({"documentId":"xy3ggmhszcxyadw2qa14oqse","slug":"how-to-live-in-thailand-as-a-digital-nomad","originalPublishedAt":"2026-10-11T10:00:41.000Z"}),
  Object.freeze({"documentId":"wmy456a8f3vjlni8nhccz319","slug":"cost-of-living-ho-chi-minh-city-nomads","originalPublishedAt":"2026-10-09T06:03:59.000Z"}),
  Object.freeze({"documentId":"rans5dex6hnrhrwgh5grv6mh","slug":"dental-care-abroad-digital-nomads","originalPublishedAt":"2026-10-03T10:01:25.000Z"}),
  Object.freeze({"documentId":"kc7fnh0itkn6xb51dlc1poxl","slug":"slow-travel-budget-digital-nomad","originalPublishedAt":"2026-10-01T12:17:11.000Z"}),
  Object.freeze({"documentId":"uxg2sj6iozigeyvqxxebmpe6","slug":"coliving-vs-apartment-rental-digital-nomads","originalPublishedAt":"2026-09-28T07:49:28.000Z"}),
  Object.freeze({"documentId":"yckd27md4jktxyekslclirde","slug":"best-vpn-for-digital-nomads","originalPublishedAt":"2026-09-27T10:01:23.000Z"}),
  Object.freeze({"documentId":"rmprpxwdzltme22j1lhfh43w","slug":"crypto-taxes-for-digital-nomads","originalPublishedAt":"2026-09-19T10:06:09.000Z"})
]);
const approvedSeparateDisplay = new Set(EXISTING_PUBLICATIONS.map(r=>r.documentId));
export const MAX_CORRECTIVE_PUBLICATIONS = 25; // one bounded evidence snapshot, never expand by guess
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
  const origin=findCorrectedDocument(article);
  return {
    published: originalPublicationDate(article),
    modified: article.updatedAt,
    // Prospective registrations do not change existing visible labels until a real restamp.
    showSeparateDates: !!origin && (approvedSeparateDisplay.has(article.documentId) || article.publishedAt!==origin.originalPublishedAt),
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
