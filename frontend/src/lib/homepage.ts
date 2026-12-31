import { effectiveDisplayDate } from "./publication-dates.ts";
import type { StrapiArticle } from "./strapi.ts";

export const HOMEPAGE_HERO_IMAGE = "/homepage/remote-work-mediterranean.png";

export const MONEY_SETUP_SLUG = "multi-currency-accounts";

export const FEATURED_SLUGS = [
  "best-countries-for-remote-workers",
  "europe-travel-rules",
  "cost-of-living-cape-town-nomads",
] as const;

export const HOMEPAGE_COPY = {
  eyebrow: "Nomadomics field notes",
  title: "Make a life abroad that works in real life.",
  intro:
    "Independent guides for choosing a base, planning the move, and setting up money across borders.",
  heroAlt:
    "Laptop, coffee, and notebook on a Mediterranean terrace overlooking a coastal village",
  heroCaption: "Field notes for living well abroad.",
  moneySetupLabel: "Read the money setup guide",
  moneySetupFallbackLabel: "Explore money guides",
  destinationsLabel: "Explore destinations",
  pillarsEyebrow: "Choose your route",
  pillarsTitle: "Start with the question you need answered",
  pillarsIntro:
    "Choose a practical guide for the decision in front of you, then keep moving with clearer next steps.",
  picksEyebrow: "Start here",
  picksTitle: "The guides worth opening first",
  picksIntro: "A considered place to begin before your next move.",
  latestEyebrow: "Fresh from the field",
  latestTitle: "Recent field notes",
  latestIntro: "Three practical reads for better decisions before, during, and after the flight.",
  allGuidesLabel: "All guides",
  trustEyebrow: "The Nomadomics approach",
  trustTitle: "Useful beats aspirational.",
  trustBody:
    "We care about the parts of travel that happen after the postcard: the trade-offs, the costs, and the small systems that make a place livable.",
  trustCta: "Read our editorial approach",
} as const;

export interface HomepageSelection {
  lead: StrapiArticle | null;
  featured: StrapiArticle[];
  latest: StrapiArticle[];
  moneySetup: StrapiArticle | null;
}

/**
 * Select homepage slots deterministically rather than trusting API order.
 * Curated slugs fall back to newest published articles; the money-setup guide
 * is excluded from the feed when it is only linked from the hero.
 */
export function selectHomepageArticles(
  articles: readonly StrapiArticle[],
): HomepageSelection {
  const bySlug = new Map(articles.map((article) => [article.slug, article]));
  const lead = bySlug.get(FEATURED_SLUGS[0]) ?? articles[0] ?? null;
  const used = new Set<string>();

  if (lead) used.add(lead.slug);

  const featured: StrapiArticle[] = [];
  for (const slug of FEATURED_SLUGS.slice(1)) {
    const article = bySlug.get(slug);
    if (!article || used.has(article.slug)) continue;
    featured.push(article);
    used.add(article.slug);
  }

  for (const article of articles) {
    if (featured.length >= 2) break;
    if (used.has(article.slug) || article.slug === MONEY_SETUP_SLUG) continue;
    featured.push(article);
    used.add(article.slug);
  }

  const moneySetup = bySlug.get(MONEY_SETUP_SLUG) ?? null;
  if (moneySetup) used.add(moneySetup.slug);

  return {
    lead,
    featured,
    latest: articles.filter((article) => !used.has(article.slug)).slice(0, 3),
    moneySetup,
  };
}

/** The homepage bridge always stays internal and falls back safely. */
export function moneySetupHref(moneySetup: StrapiArticle | null): string {
  return moneySetup ? `/${moneySetup.slug}` : "/category/banking";
}

/** The reader-approved homepage positions are an explicit published-only allowlist.
 * Missing or duplicate rows are omitted; never rotate into a held or unknown article.
 * Existing category/offer mapping is untouched. Labels here are editorial navigation labels.
 */
export const APPROVED_HOMEPAGE_LEAD = "data-backup-strategy-digital-nomads";
export const APPROVED_HOMEPAGE_MORE = [
  "cost-of-living-chiang-mai",
  "budget-travel-accommodation-hacks",
  "phone-tethering-vs-portable-hotspot",
  "ask-employer-to-work-remotely-abroad",
  "coffee-shop-work-etiquette-digital-nomads",
] as const;
export const APPROVED_HOMEPAGE_LABELS: Readonly<Record<string, string>> = {
  "cost-of-living-chiang-mai": "Cities",
  "budget-travel-accommodation-hacks": "Travel",
  "phone-tethering-vs-portable-hotspot": "Gear & Tools",
  "ask-employer-to-work-remotely-abroad": "Remote work",
  "coffee-shop-work-etiquette-digital-nomads": "Remote work",
};
export function selectApprovedHomepageArticles(articles: readonly StrapiArticle[]) {
  const exact = (slug: string): StrapiArticle | null => {
    const rows = articles.filter(a => a.slug === slug && a.status === "published" && a.publishedAt);
    return rows.length === 1 ? rows[0] : null;
  };
  return {
    lead: exact(APPROVED_HOMEPAGE_LEAD),
    more: APPROVED_HOMEPAGE_MORE.map(exact).filter((row): row is StrapiArticle => row !== null),
  };
}


// A new publication belongs in the first slot, not a restamped refresh.
// Curated browsing remains explicit, and ambiguous/draft rows never become cards.
export const REVIEWED_HOME_FALLBACKS = [
  "europe-night-trains-guide", "manage-files-offline-on-travel-days",
] as const;

export function selectHomepageWithLatest(
  articles: readonly StrapiArticle[],
  hasCover: (slug: string) => boolean = () => true,
) {
  const base = selectApprovedHomepageArticles(articles);
  const eligible = articles.filter(a =>
    a.status === "published" && a.publishedAt &&
    /^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(a.slug) &&
    articles.filter(b => b.status === "published" && b.publishedAt &&
      (b.slug === a.slug || b.documentId === a.documentId)).length === 1 &&
    Number.isFinite(Date.parse(effectiveDisplayDate(a) ?? "")) &&
    Date.parse(effectiveDisplayDate(a) ?? "") <= Date.now() && hasCover(a.slug)
  );
  const latest = eligible.filter(a => a.slug !== base.lead?.slug).sort((a,b) =>
    Date.parse(effectiveDisplayDate(b) ?? "") - Date.parse(effectiveDisplayDate(a) ?? "") ||
    a.slug.localeCompare(b.slug)
  )[0] ?? null;
  const more = base.more.filter(a => a.slug !== latest?.slug && hasCover(a.slug));
  for (const slug of REVIEWED_HOME_FALLBACKS) {
    if (more.length >= 5) break;
    const row = eligible.find(a => a.slug === slug);
    if (row && row.slug !== latest?.slug && row.slug !== base.lead?.slug &&
        !more.some(a => a.slug === row.slug)) more.push(row);
  }
  return { lead: base.lead, latest, more };
}
