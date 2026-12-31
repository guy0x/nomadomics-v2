/** Bounded temporary registry: 26 verified origins + 44 explicitly preserved existing public display dates, staged only.
 * This is a display/ordering policy, not a claim that CMS publishedAt is immutable.
 * Keep the raw Strapi timestamp intact. Display-only date baselines are not original-publication evidence.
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
  Object.freeze({"documentId":"rmprpxwdzltme22j1lhfh43w","slug":"crypto-taxes-for-digital-nomads","originalPublishedAt":"2026-09-19T10:06:09.000Z"}),
  // Exact first native publication, independently verified live on December 31.
  Object.freeze({"documentId":"ddwpvfjs5ewbe7wta0jjvlsl","slug":"five-french-cities-beyond-paris","originalPublishedAt":"2026-12-31T10:55:22.365Z"})
]);
/** Current display baselines captured from concordant raw CMS/public/RSS evidence.
 * These dates are deliberately NOT originalPublishedAt, even where a different
 * historical origin candidate exists. Three ambiguous native-layer slugs excluded.
 */
export interface DisplayDateRecord {
  readonly documentId:string;
  readonly slug:string;
  readonly displayedPublishedAt:string;
  readonly provenance:"current_display_not_original";
}
export type PublicationDateRecord=OriginalDateRecord|DisplayDateRecord;
export const DISPLAY_DATE_BASELINES: readonly DisplayDateRecord[]=Object.freeze([
  Object.freeze({"documentId":"strak2xo63jsubbs6qqwhx0s","slug":"best-atms-in-spain","displayedPublishedAt":"2026-10-11T22:05:37.003Z","provenance":"current_display_not_original"} as const),
  Object.freeze({"documentId":"yvgs92ljvfckq50nvxabfzf2","slug":"best-multi-currency-credit-cards","displayedPublishedAt":"2026-10-11T22:07:01.914Z","provenance":"current_display_not_original"} as const),
  Object.freeze({"documentId":"qtzh7wxp80lhpy1qn06u8bof","slug":"best-vpns-for-traveling","displayedPublishedAt":"2026-10-11T22:07:02.030Z","provenance":"current_display_not_original"} as const),
  Object.freeze({"documentId":"su1sx6rek6wnz7yfaayna7qh","slug":"common-travel-scams","displayedPublishedAt":"2026-10-11T22:07:07.115Z","provenance":"current_display_not_original"} as const),
  Object.freeze({"documentId":"gmr4nxvklinvvt604bw8tr6f","slug":"multi-currency-accounts","displayedPublishedAt":"2026-10-11T22:07:13.066Z","provenance":"current_display_not_original"} as const),
  Object.freeze({"documentId":"yz7ptzrc5mypkb56f7eqt7w5","slug":"nomad-health-insurance-guide","displayedPublishedAt":"2026-10-11T22:09:32.669Z","provenance":"current_display_not_original"} as const),
  Object.freeze({"documentId":"g0jrl609rf89bcwz91cwv1qp","slug":"best-esim-plans-for-digital-nomads","displayedPublishedAt":"2026-10-11T22:05:37.108Z","provenance":"current_display_not_original"} as const),
  Object.freeze({"documentId":"hofzab2uli35zxu5i2igzy1a","slug":"digital-nomad-taxes","displayedPublishedAt":"2026-10-11T22:07:07.191Z","provenance":"current_display_not_original"} as const),
  Object.freeze({"documentId":"k70ciuj06jkvk6bxrz2t8y9y","slug":"europe-travel-rules","displayedPublishedAt":"2026-10-11T22:07:07.232Z","provenance":"current_display_not_original"} as const),
  Object.freeze({"documentId":"s3grxo1ly8gwa0kue6rmio99","slug":"best-countries-for-remote-workers","displayedPublishedAt":"2026-10-11T22:05:37.056Z","provenance":"current_display_not_original"} as const),
  Object.freeze({"documentId":"otub60qr0ju44fwghd3yof0o","slug":"best-tax-free-shopping-destinations","displayedPublishedAt":"2026-10-11T22:07:01.959Z","provenance":"current_display_not_original"} as const),
  Object.freeze({"documentId":"qhfujfejav8an7pjkty7bzxc","slug":"rural-digital-nomad-destinations","displayedPublishedAt":"2026-10-11T22:07:18.640Z","provenance":"current_display_not_original"} as const),
  Object.freeze({"documentId":"d8kqzcvyanx2ljmuoftqopst","slug":"top-geoarbitrage-hotspots","displayedPublishedAt":"2026-10-11T22:07:18.681Z","provenance":"current_display_not_original"} as const),
  Object.freeze({"documentId":"j5dd717tobi4hmxhi0hyt25h","slug":"budget-travel-accommodation-hacks","displayedPublishedAt":"2026-10-11T22:07:02.063Z","provenance":"current_display_not_original"} as const),
  Object.freeze({"documentId":"qdxa6auf2h6an7uwp1bicell","slug":"how-to-legally-pay-less-tax-as-a-digital-nomad","displayedPublishedAt":"2026-10-11T22:07:12.969Z","provenance":"current_display_not_original"} as const),
  Object.freeze({"documentId":"okf9u5gjjqrcps25iozu7gz9","slug":"best-virtual-mailbox-nomads","displayedPublishedAt":"2026-10-11T22:07:01.994Z","provenance":"current_display_not_original"} as const),
  Object.freeze({"documentId":"nugl9vghc1j66rgigmcgmqsg","slug":"cost-of-living-barcelona-digital-nomads","displayedPublishedAt":"2026-10-04T13:16:51.000Z","provenance":"current_display_not_original"} as const),
  Object.freeze({"documentId":"w50jvmmuby48vhfchljmvtzb","slug":"get-paid-freelancer-abroad","displayedPublishedAt":"2026-10-11T22:07:12.930Z","provenance":"current_display_not_original"} as const),
  Object.freeze({"documentId":"vv6r4dyt8ph26f5ive8wftfg","slug":"tax-residency-183-day-rule","displayedPublishedAt":"2026-09-21T09:33:00.000Z","provenance":"current_display_not_original"} as const),
  Object.freeze({"documentId":"o82fkf5nxn9ca1f8k202puor","slug":"travel-insurance-exclusions","displayedPublishedAt":"2026-09-27T22:07:46.000Z","provenance":"current_display_not_original"} as const),
  Object.freeze({"documentId":"o867n23s52cxmqiicjfp3axg","slug":"travel-insurance-for-digital-nomads","displayedPublishedAt":"2026-10-11T22:07:18.805Z","provenance":"current_display_not_original"} as const),
  Object.freeze({"documentId":"h2namtnlw8sf0usuabb82bcr","slug":"7-best-flight-booking-apps","displayedPublishedAt":"2026-10-11T22:05:36.936Z","provenance":"current_display_not_original"} as const),
  Object.freeze({"documentId":"zpotvqq7rgkdhitvfg1w37i3","slug":"digital-nomad-communities-every-major-hub","displayedPublishedAt":"2026-10-25T12:00:12.995Z","provenance":"current_display_not_original"} as const),
  Object.freeze({"documentId":"vnb73p8xsdhpgfp5zintomq3","slug":"cost-of-living-buenos-aires-digital-nomads","displayedPublishedAt":"2026-10-25T12:00:13.064Z","provenance":"current_display_not_original"} as const),
  Object.freeze({"documentId":"tku97bhbp8n928asfppj9ul0","slug":"cost-of-living-tbilisi-digital-nomads","displayedPublishedAt":"2026-10-25T12:00:13.110Z","provenance":"current_display_not_original"} as const),
  Object.freeze({"documentId":"o04t8ulksrq7ukb11rl7u4ti","slug":"portable-wifi-vs-esim-vs-local-sim","displayedPublishedAt":"2026-10-25T12:00:13.147Z","provenance":"current_display_not_original"} as const),
  Object.freeze({"documentId":"svhos1peib4o79qwzbtsv4d9","slug":"international-health-insurance-claims-abroad","displayedPublishedAt":"2026-10-25T12:00:13.174Z","provenance":"current_display_not_original"} as const),
  Object.freeze({"documentId":"siro78ox57i65j5ib3z116sj","slug":"cash-vs-card-abroad","displayedPublishedAt":"2026-12-21T12:25:00.055Z","provenance":"current_display_not_original"} as const),
  Object.freeze({"documentId":"lzfxhv7e8z6mrcikjj73h7zc","slug":"retirement-accounts-us-nomads","displayedPublishedAt":"2026-12-21T12:25:00.112Z","provenance":"current_display_not_original"} as const),
  Object.freeze({"documentId":"slvs6a8atlt276fdkpabgt4z","slug":"cost-of-living-berlin-digital-nomads","displayedPublishedAt":"2026-12-21T12:25:00.213Z","provenance":"current_display_not_original"} as const),
  Object.freeze({"documentId":"hezwv8w9sxl01afc53302g5x","slug":"feie-guide-for-digital-nomads","displayedPublishedAt":"2026-12-21T12:25:00.244Z","provenance":"current_display_not_original"} as const),
  Object.freeze({"documentId":"e5m69b480uzd00vauu921uls","slug":"how-to-open-a-us-bank-account-as-an-expat","displayedPublishedAt":"2026-12-21T12:25:00.282Z","provenance":"current_display_not_original"} as const),
  Object.freeze({"documentId":"ig6f157ssfqnjsjfy909qh05","slug":"is-crypto-worth-it","displayedPublishedAt":"2026-12-21T12:25:00.311Z","provenance":"current_display_not_original"} as const),
  Object.freeze({"documentId":"y2p4nwuzb8u7v5wk776iefce","slug":"travel-hacking-for-beginners","displayedPublishedAt":"2026-12-21T12:25:00.337Z","provenance":"current_display_not_original"} as const),
  Object.freeze({"documentId":"a34pjtq42gf6i17y195700t6","slug":"cost-of-living-chiang-mai","displayedPublishedAt":"2026-12-21T12:25:00.362Z","provenance":"current_display_not_original"} as const),
  Object.freeze({"documentId":"zh8a530815lsnim96oscu8vs","slug":"backpack-vs-suitcase-year-abroad","displayedPublishedAt":"2026-12-21T12:25:00.436Z","provenance":"current_display_not_original"} as const),
  Object.freeze({"documentId":"mea8u82n412yd46wp52vkm9j","slug":"tipping-customs-around-the-world","displayedPublishedAt":"2026-12-21T12:25:00.499Z","provenance":"current_display_not_original"} as const),
  Object.freeze({"documentId":"icn937z1f163q9ytnp6m1k3a","slug":"electricity-voltage-plugs-abroad","displayedPublishedAt":"2026-12-21T12:25:00.534Z","provenance":"current_display_not_original"} as const),
  Object.freeze({"documentId":"qibuosizs73d6wlvtjtklpv1","slug":"babysitters-and-childcare-nomad-families","displayedPublishedAt":"2026-12-21T12:25:00.563Z","provenance":"current_display_not_original"} as const),
  Object.freeze({"documentId":"dxb270l05pu6i5k4pz19t2vb","slug":"first-aid-kit-for-long-term-travel","displayedPublishedAt":"2026-12-21T12:25:00.614Z","provenance":"current_display_not_original"} as const),
  Object.freeze({"documentId":"jsjc7ldd8smrx67m84imnthc","slug":"processing-times-at-common-border-crossings","displayedPublishedAt":"2026-12-21T12:25:00.637Z","provenance":"current_display_not_original"} as const),
  Object.freeze({"documentId":"ccbmmn2af39wp9enkw86v5j0","slug":"flight-delay-compensation-eu261","displayedPublishedAt":"2026-12-21T12:25:00.659Z","provenance":"current_display_not_original"} as const),
  Object.freeze({"documentId":"cew5muankxordy58uhmzpdt6","slug":"house-sitting-for-digital-nomads","displayedPublishedAt":"2026-12-21T12:25:00.683Z","provenance":"current_display_not_original"} as const),
  Object.freeze({"documentId":"dara40dgsi2wh7ftvinw0cnb","slug":"ask-employer-to-work-remotely-abroad","displayedPublishedAt":"2026-12-21T12:25:00.707Z","provenance":"current_display_not_original"} as const)
]);
export const DATE_REGISTRY: readonly PublicationDateRecord[]=Object.freeze([...CORRECTIVE_PUBLICATIONS,...DISPLAY_DATE_BASELINES]);
const approvedSeparateDisplay = new Set(EXISTING_PUBLICATIONS.map(r=>r.documentId));
export const MAX_CORRECTIVE_PUBLICATIONS = 70; // one bounded evidence snapshot, never expand by guess
export function validateRegistry(records: readonly PublicationDateRecord[]) {
  if (!records.length || records.length>MAX_CORRECTIVE_PUBLICATIONS) throw new Error("registry bound");
  const ids = new Set<string>(), slugs = new Set<string>();
  let originals=0, baselines=0;
  for (const r of records) {
    const original="originalPublishedAt" in r, baseline="displayedPublishedAt" in r;
    if (original===baseline || (baseline && r.provenance!=="current_display_not_original")) throw new Error("invalid registry provenance");
    const value=original?r.originalPublishedAt:r.displayedPublishedAt;
    if (original) originals++; else baselines++;
    if (!/^[a-z0-9]+$/.test(r.documentId) || !/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(r.slug) ||
      !Number.isFinite(Date.parse(value)) ||
      new Date(value).toISOString()!==value ||
      ids.has(r.documentId) || slugs.has(r.slug)) throw new Error("invalid/duplicate registry identity/date");
    ids.add(r.documentId); slugs.add(r.slug);
  }
  if(originals>26 || baselines>44) throw new Error("registry provenance bound");
  return records;
}
validateRegistry(DATE_REGISTRY);

interface DateRecord {
  documentId: string;
  slug: string;
  status: string;
  publishedAt: string | null;
  updatedAt: string;
  createdAt: string;
}
export function findCorrectedDocument(article: DateRecord, records: readonly PublicationDateRecord[]=DATE_REGISTRY) {
  return records.find(r=>r.documentId===article.documentId && r.slug===article.slug &&
    article.status==="published" && article.publishedAt!==null);
}
export function isCorrectedDocument(article: DateRecord, records: readonly PublicationDateRecord[]=DATE_REGISTRY): boolean {
  return !!findCorrectedDocument(article, records);
}
/** Only exact verified origins; never imply a display baseline or raw stamp is original. */
export function verifiedOriginalPublicationDate(article:DateRecord,records:readonly PublicationDateRecord[]=DATE_REGISTRY):string|null {
  const record=findCorrectedDocument(article,records);
  return record && "originalPublishedAt" in record ? record.originalPublishedAt : null;
}
/** Effective dates preserve already public ordering/metadata. Not a first-publication claim. */
export function effectiveDisplayDate(article:DateRecord,records:readonly PublicationDateRecord[]=DATE_REGISTRY):string|null {
  const record=findCorrectedDocument(article,records);
  return record ? ("originalPublishedAt" in record ? record.originalPublishedAt : record.displayedPublishedAt) : article.publishedAt;
}
export function publicDateFields(article: DateRecord) {
  const record=findCorrectedDocument(article);
  const verified=!!record && "originalPublishedAt" in record;
  const effective=effectiveDisplayDate(article);
  const separate=!!record && (approvedSeparateDisplay.has(article.documentId) || article.publishedAt!==effective);
  return {
    published: effective,
    modified: article.updatedAt,
    showSeparateDates: separate,
    provenance: verified ? "verified_original" : record ? "current_display_not_original" : "raw_managed_unverified",
    displayLabel: separate ? "Published" : "Updated",
  };
}
export function registryFilter(operator:"in"|"notIn",records:readonly PublicationDateRecord[]=DATE_REGISTRY):string {
  return validateRegistry(records).map((r,i)=>`filters[documentId][$${operator}][${i}]=${encodeURIComponent(r.documentId)}`).join("&");
}
export function validateCorrectionRows<T extends DateRecord>(rows:readonly T[],records:readonly PublicationDateRecord[]=DATE_REGISTRY): T[] {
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
  records: readonly PublicationDateRecord[]=DATE_REGISTRY,
): T[] {
  const excluded=new Set(validateRegistry(records).map(r=>r.documentId));
  if (ordinary.some(a=>excluded.has(a.documentId))) throw new Error("expected corrected document exclusion; refusing ambiguous list");
  const valid=validateCorrectionRows(correction,records);
  const date=(r:T)=>Date.parse(effectiveDisplayDate(r,records)??"")||0;
  return [...ordinary,...valid].sort((a,b)=>date(b)-date(a)).slice(0,limit);
}
