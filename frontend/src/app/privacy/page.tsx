import type { Metadata } from "next";
import Link from "next/link";
import { CONTACT_EMAIL, CONTACT_MAILTO } from "@/lib/contact";

/**
 * Privacy policy.
 *
 * Every claim here describes something this site actually does — verify against
 * the code before editing, because a policy that overstates or understates our
 * processing is worse than none:
 *   - no cookies / no client storage: nothing in `src/` touches document.cookie,
 *     localStorage or sessionStorage, and live responses send no Set-Cookie.
 *   - analytics: `@vercel/analytics` ONLY (`<Analytics />` mounted in
 *     `src/app/layout.tsx`, server-side proxied so no third-party script is
 *     loaded) — cookie-less and aggregate-only. Vercel Speed Insights is NOT
 *     installed and no page references it, so it must not be named as a
 *     processor: re-add it here only once `@vercel/speed-insights` is a
 *     dependency AND its component is mounted (launch-checklist L5).
 *   - fonts are self-hosted at build time by `next/font/google` — no request to
 *     Google is made from a reader's browser.
 *   - affiliate links live in `src/lib/offers.ts` and render with
 *     `rel="sponsored"`.
 * If a processor, cookie, form, or ad network is ever added, update this page in
 * the same change.
 */

const LAST_UPDATED = "27 December 2026";

export const metadata: Metadata = {
  title: "Privacy Policy",
  description:
    "What Nomadomics collects, why, and who processes it — hosting, cookie-less aggregate analytics, affiliate links, and how to reach us about your data.",
};

export default function PrivacyPage() {
  return (
    <div className="mx-auto max-w-3xl px-4 py-12 sm:px-6">
      <h1 className="font-display text-3xl font-bold tracking-tight text-ink-950 sm:text-4xl">
        Privacy Policy
      </h1>
      <p className="mt-3 text-sm text-ink-500">Last updated: {LAST_UPDATED}</p>

      <div className="article-body mt-8">
        <p>
          This page explains what data Nomadomics collects, why, and what you
          can ask us to do about it.
        </p>

        <h2 id="in-short">In short</h2>
        <ul>
          <li>
            There are <strong>no accounts, no newsletter, no comments and no
            forms</strong> on this site. We do not ask you for personal data in
            order to read anything.
          </li>
          <li>
            We use <strong>no cookies and no third-party ad trackers</strong>.
            We do not sell personal information or share it for targeted advertising.
          </li>
          <li>
            We use <strong>cookie-less, aggregate analytics</strong> (Vercel Web
            Analytics) so we know which guides are read and roughly where from.
            We see totals, not you.
          </li>
          <li>
            Some outbound links are <strong>affiliate links</strong> that earn us
            a commission. Once you click one you are on the partner&rsquo;s site
            and their privacy policy applies — not ours.
          </li>
          <li>
            If you email us, we have your address and your message. We use it to
            reply, and we do not add you to any list.
          </li>
        </ul>

        <h2 id="who-we-are">Who we are</h2>
        <p>
          Nomadomics (&ldquo;we&rdquo;, &ldquo;us&rdquo;) is an independently
          published editorial site at{" "}
          <a href="https://nomadomics.blog">nomadomics.blog</a>. For anything on
          this page — including any request about your data — write to{" "}
          <a href={CONTACT_MAILTO}>{CONTACT_EMAIL}</a>. Our editorial standards,
          and how we make money, are set out on the{" "}
          <Link href="/editorial">About &amp; Editorial Policy</Link> page.
        </p>

        <h2 id="what-we-collect">What we collect and why</h2>
        <p id="reading">
          Our hosting provider, <strong>Vercel</strong>, processes basic technical
          data (IP address, browser, requested URL and timestamp) to deliver
          pages and prevent abuse.
        </p>
        <p id="analytics">
          <strong>Vercel Web Analytics</strong> provides cookie-less, aggregate
          readership statistics, such as pages viewed, referring sites, approximate
          location and device or browser type. <span id="search-console">Google Search Console</span>
          provides aggregate search-performance reports. Neither is used by us
          to build personal profiles.
        </p>
        <p id="email">
          If you voluntarily email us, we use your message to respond. Where
          applicable, our legal basis is our legitimate interests in operating,
          protecting and improving the site and responding to enquiries.
          <span id="cookies" aria-hidden="true" />
          <span id="what-we-dont" aria-hidden="true" />
        </p>

        <h2 id="affiliate-links">Affiliate links</h2>
        <p id="third-parties">
          We may earn a commission if you sign up through an affiliate link, at
          no extra cost to you. This does not influence our recommendations; see
          our <Link href="/editorial">editorial policy</Link>. Partners may set
          their own cookies and process data under their own privacy policies.
          Partners may report referral or commission activity to us; they handle
          any account and purchase details on their own sites.
        </p>

        <h2 id="data-protection">Data protection</h2>
        <p id="transfers">
          Hosting, analytics and email providers process data on our behalf.
          Data may be processed internationally, including in the United States.
          Where applicable, providers use transfer safeguards; contact us for details.
          Technical data is retained under provider arrangements; correspondence
          is kept only as long as necessary.
        </p>
        <p id="security">
          We use HTTPS and limit access to publishing systems. We keep the data
          we hold to a minimum.
        </p>

        <h2 id="your-rights">Your privacy rights</h2>
        <p>
          Depending on applicable law, you may request access, correction,
          deletion, restriction or portability; object to processing; withdraw
          consent where relevant; or complain to your data protection authority.
          We do not sell personal information or share it for targeted advertising.
        </p>
        <p id="children">
          Nomadomics is not directed at children under 16. We do not knowingly
          collect their personal data; please contact us if you believe we have,
          and we will delete it.
        </p>
        <p id="changes">
          We update the date above when this policy changes and announce material
          changes on the site. <span id="contact">For privacy questions or requests,
          email <a href={CONTACT_MAILTO}>{CONTACT_EMAIL}</a>.</span>
        </p>
      </div>
    </div>
  );
}
