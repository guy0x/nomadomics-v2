import assert from "node:assert/strict";
import { test } from "node:test";
import { articleOffersFor, commercialForSlug, defaultOfferForCategory } from "./offers.ts";

const targets = ["multi-currency-accounts", "best-vpns-for-traveling"];
const categories = ["banking", "gear", "taxes", "travel", "unknown"];
const controls = ["digital-nomad-taxes", "best-multi-currency-credit-cards", "best-vpn-for-digital-nomads", "international-banking-guide", "Multi-Currency-Accounts", "multi-currency-accounts-guide", "best-vpns-for-traveling-guide", "best-vpns-for-Traveling"];

test("exact target guard wins over every category and direct commercial mapping", () => {
  for (const slug of targets) for (const cat of categories) {
    assert.ok(commercialForSlug(slug));
    assert.deepEqual(articleOffersFor(slug, cat), { commercial: undefined, stickyOffer: undefined });
  }
});
test("preserves raw offer configuration, even if tracking later changes", () => {
  const before = commercialForSlug("best-vpns-for-traveling")!;
  const tracked = before.quickVerdict!.offer;
  const oldHref = tracked.href;
  try {
    tracked.href = "https://example.test/tracked";
    for (const cat of categories) assert.deepEqual(articleOffersFor("best-vpns-for-traveling", cat), { commercial: undefined, stickyOffer: undefined });
    assert.equal(commercialForSlug("best-vpns-for-traveling"), before);
  } finally { tracked.href = oldHref; }
  assert.ok(defaultOfferForCategory("banking"));
});
test("preserves former direct offer and fallback resolution for every control and category", () => {
  for (const slug of controls) for (const cat of categories) {
    const commercial = commercialForSlug(slug);
    assert.deepEqual(articleOffersFor(slug, cat), { commercial, stickyOffer: commercial?.stickyOffer ?? defaultOfferForCategory(cat) });
  }
});
