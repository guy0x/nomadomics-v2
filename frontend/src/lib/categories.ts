/**
 * Category taxonomy.
 *
 * Articles don't carry a category field in Strapi yet, so we derive the
 * category from the slug. This map is the single source of truth — when a
 * `category` field is added to the schema, swap `categoryForSlug` to read it.
 */

export interface Category {
  slug: string;
  name: string;
  tagline: string;
  description: string;
}

export const CATEGORIES: Category[] = [
  {
    slug: "banking",
    name: "Banking",
    tagline: "Multi-currency accounts & cards",
    description:
      "Multi-currency accounts, travel credit cards, and ATMs — move money across borders without the fees.",
  },
  {
    slug: "taxes",
    name: "Taxes",
    tagline: "Nomad tax strategy",
    description:
      "Tax residency, geoarbitrage, and legal frameworks for keeping more of what you earn abroad.",
  },
  {
    slug: "travel",
    name: "Travel",
    tagline: "Flights, visas & rules",
    description:
      "Flight booking, entry rules, and the logistics of moving between countries cheaply and legally.",
  },
  {
    slug: "gear",
    name: "Gear & Tools",
    tagline: "VPNs, apps & software",
    description:
      "The software stack for working anywhere — VPNs, booking apps, and security tools.",
  },
  {
    slug: "cities",
    name: "Cities",
    tagline: "Where to base yourself",
    description:
      "Destinations and hubs ranked by cost, connectivity, and quality of life for remote workers.",
  },
];

/** Exact reviewed editorial category overrides. No wildcard or new-slug reassignment. */
const EXACT_EDITORIAL_CATEGORIES: Readonly<Record<string, string>> = {
  "best-countries-for-remote-workers": "cities",
  "best-esim-plans-for-digital-nomads": "gear",
  "cash-vs-card-abroad": "banking",
  "cost-of-living-bangkok-digital-nomads": "cities",
  "cost-of-living-barcelona-digital-nomads": "cities",
  "cost-of-living-berlin-digital-nomads": "cities",
  "cost-of-living-buenos-aires-digital-nomads": "cities",
  "cost-of-living-chiang-mai": "cities",
  "cost-of-living-da-nang-digital-nomads": "cities",
  "cost-of-living-ho-chi-minh-city-nomads": "cities",
  "cost-of-living-mexico-city": "cities",
  "cost-of-living-tbilisi-digital-nomads": "cities",
  "digital-nomad-communities-every-major-hub": "cities",
  "electricity-voltage-plugs-abroad": "gear",
  "feie-guide-for-digital-nomads": "taxes",
  "get-paid-freelancer-abroad": "banking",
  "long-stay-travel-gear-essentials": "gear",
  "manage-files-offline-on-travel-days": "gear",
  "phone-tethering-vs-portable-hotspot": "gear",
  "portable-wifi-vs-esim-vs-local-sim": "gear",
  "satellite-internet-for-digital-nomads": "gear",
  "satellite-messaging-in-remote-areas": "gear",
};

/** slug substring -> category slug. Order matters: first match wins. */
const SLUG_CATEGORY_MAP: Array<[string, string]> = [
  ["data-backup-strategy-digital-nomads", "gear"],
  ["multi-currency", "banking"],
  ["credit-card", "banking"],
  ["atm", "banking"],
  ["bank", "banking"],
  ["tax", "taxes"],
  ["geoarbitrage", "taxes"],
  ["crypto", "taxes"],
  ["flight", "travel"],
  ["visa", "travel"],
  ["travel-rules", "travel"],
  ["travel-hacks", "travel"],
  ["tax-free-shopping", "travel"],
  ["vpn", "gear"],
  ["apps", "gear"],
  ["nomad-destination", "cities"],
  ["rural", "cities"],
  ["cities", "cities"],
];

/** Existing mapping preserves offer eligibility and recommendation ordering independently of editorial taxonomy. */
export function legacyCategoryForSlug(articleSlug: string): Category {
  for (const [needle, cat] of SLUG_CATEGORY_MAP) {
    if (articleSlug.includes(needle)) {
      return CATEGORIES.find((c) => c.slug === cat) ?? CATEGORIES[0];
    }
  }
  return CATEGORIES[2]; // default: travel
}

export function categoryForSlug(articleSlug: string): Category {
  if (Object.prototype.hasOwnProperty.call(EXACT_EDITORIAL_CATEGORIES, articleSlug)) {
    return CATEGORIES.find((c) => c.slug === EXACT_EDITORIAL_CATEGORIES[articleSlug]) ?? CATEGORIES[0];
  }
  return legacyCategoryForSlug(articleSlug);
}

export function getCategory(slug: string): Category | undefined {
  return CATEGORIES.find((c) => c.slug === slug);
}
