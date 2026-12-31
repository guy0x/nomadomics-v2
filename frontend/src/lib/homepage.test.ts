import { test } from "node:test";
import assert from "node:assert/strict";
import { existsSync } from "node:fs";
import { fileURLToPath } from "node:url";
import type { StrapiArticle } from "./strapi.ts";
import {
  FEATURED_SLUGS,
  HOMEPAGE_COPY,
  HOMEPAGE_HERO_IMAGE,
  MONEY_SETUP_SLUG,
  moneySetupHref,
  selectHomepageArticles,
  selectApprovedHomepageArticles, selectHomepageWithLatest, APPROVED_HOMEPAGE_LEAD, APPROVED_HOMEPAGE_MORE,
} from "./homepage.ts";

const article = (slug: string, title = slug): StrapiArticle => ({
  id: slug.length,
  documentId: `doc-${slug}`,
  title,
  slug,
  excerpt: `Excerpt for ${slug}`,
  bodyMarkdown: "one two three four five six seven eight nine ten",
  metaTitle: null,
  metaDescription: null,
  focusKeyword: null,
  targetKeywords: null,
  seoScore: null,
  readabilityScore: null,
  status: "published",
  publishedAt: "2026-10-24T00:00:00.000Z",
  updatedAt: "2026-10-24T00:00:00.000Z",
  createdAt: "2026-10-24T00:00:00.000Z",
});

test("pins the curated lead and feature order regardless of API order", () => {
  const input = [
    article("unrelated-first"),
    article(FEATURED_SLUGS[2]),
    article(FEATURED_SLUGS[0]),
    article(FEATURED_SLUGS[1]),
    article(MONEY_SETUP_SLUG),
    article("unrelated-last"),
  ];

  const selected = selectHomepageArticles(input);

  assert.equal(selected.lead?.slug, FEATURED_SLUGS[0]);
  assert.deepEqual(
    selected.featured.map((item) => item.slug),
    [FEATURED_SLUGS[1], FEATURED_SLUGS[2]],
  );
  assert.equal(selected.moneySetup?.slug, MONEY_SETUP_SLUG);
  assert.equal(moneySetupHref(selected.moneySetup), `/${MONEY_SETUP_SLUG}`);
  assert.deepEqual(
    selected.latest.map((item) => item.slug),
    ["unrelated-first", "unrelated-last"],
  );
});

test("falls back safely when curated or money-setup slugs are absent", () => {
  const selected = selectHomepageArticles([
    article("first"),
    article("second"),
    article("third"),
    article("fourth"),
  ]);

  assert.equal(selected.lead?.slug, "first");
  assert.deepEqual(
    selected.featured.map((item) => item.slug), ["second", "third"]);
  assert.deepEqual(selected.latest.map((item) => item.slug), ["fourth"]);
  assert.equal(selected.moneySetup, null);
  assert.equal(moneySetupHref(selected.moneySetup), "/category/banking");
});

test("renders a safe empty selection when Strapi has no published articles", () => {
  const selected = selectHomepageArticles([]);
  assert.deepEqual(selected, {
    lead: null,
    featured: [],
    latest: [],
    moneySetup: null,
  });
});

test("exposes intent-led copy, an editorial bridge, and a local hero path", () => {
  assert.equal(HOMEPAGE_COPY.eyebrow, "Nomadomics field notes");
  assert.equal(HOMEPAGE_COPY.title, "Make a life abroad that works in real life.");
  assert.equal(HOMEPAGE_COPY.moneySetupLabel, "Read the money setup guide");
  assert.equal(HOMEPAGE_HERO_IMAGE, "/homepage/remote-work-mediterranean.png");
});

test("hero artwork is checked into the public directory", () => {
  const heroPath = fileURLToPath(
    new URL(`../../public${HOMEPAGE_HERO_IMAGE}`, import.meta.url),
  );
  assert.equal(existsSync(heroPath), true);
});

test("homepage refresh is exact ordered published allowlist, with no held fallback", () => {
  const selected = selectApprovedHomepageArticles([
    article("held-never-promote"), ...APPROVED_HOMEPAGE_MORE.slice().reverse().map(s => article(s)),
    article(APPROVED_HOMEPAGE_LEAD),
  ]);
  assert.equal(selected.lead?.slug, APPROVED_HOMEPAGE_LEAD);
  assert.deepEqual(selected.more.map(a => a.slug), APPROVED_HOMEPAGE_MORE);
});
test("homepage refresh omits missing, draft and duplicate approved rows without promotion", () => {
  const selected = selectApprovedHomepageArticles([
    { ...article(APPROVED_HOMEPAGE_LEAD), status: "draft" },
    article(APPROVED_HOMEPAGE_MORE[0]), article(APPROVED_HOMEPAGE_MORE[0]),
    article(APPROVED_HOMEPAGE_MORE[1]), article("held-never-promote"),
  ]);
  assert.equal(selected.lead, null);
  assert.deepEqual(selected.more.map(a => a.slug), [APPROVED_HOMEPAGE_MORE[1]]);
});

test("latest card is a single newest publication and keeps five curated guides", () => {
  const curated=[article(APPROVED_HOMEPAGE_LEAD),...APPROVED_HOMEPAGE_MORE.map(s=>article(s))];
  const France={...article("five-french-cities-beyond-paris"),publishedAt:"2026-12-31T10:55:00Z"};
  const draft={...article("late-night-airport-transfer"),status:"draft" as const, publishedAt:"2026-12-31T10:56:00Z"};
  const old={...article("old-refresh"),publishedAt:"2026-08-01T00:00:00Z",updatedAt:"2026-12-31T10:57:00Z"};
  const result=selectHomepageWithLatest([old,...curated,draft,France]);
  assert.equal(result.latest?.slug,France.slug);
  assert.deepEqual(result.more.map(a=>a.slug),APPROVED_HOMEPAGE_MORE);
  assert.equal(result.lead?.slug,APPROVED_HOMEPAGE_LEAD);
});
test("latest slot excludes duplicates, future dates, missing cover and draft rows", () => {
  const a={...article("newest"),publishedAt:"2026-12-28T00:00:00Z"};
  const b={...article("no-cover"),publishedAt:"2026-12-30T00:00:00Z"};
  const c={...article("ambiguous"),publishedAt:"2026-12-29T00:00:00Z"};
  const d={...article("future"),publishedAt:"2099-01-01T00:00:00Z"};
  assert.equal(selectHomepageWithLatest([c,{...c,id:987},d,b,a],slug=>slug!==b.slug).latest?.slug,a.slug);
});
test("curated latest is not duplicated and a reviewed fallback fills its slot", () => {
  const curated=[article(APPROVED_HOMEPAGE_LEAD),...APPROVED_HOMEPAGE_MORE.map(s=>article(s))];
  curated[1]={...curated[1],publishedAt:"2026-12-30T00:00:00Z"};
  const selected=selectHomepageWithLatest([...curated,article("europe-night-trains-guide")]);
  assert.equal(selected.latest?.slug,APPROVED_HOMEPAGE_MORE[0]);
  assert.equal(selected.more.length,5);
  assert.equal(new Set([selected.latest?.slug,...selected.more.map(a=>a.slug)]).size,6);
});
