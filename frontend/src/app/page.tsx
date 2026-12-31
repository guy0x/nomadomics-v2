import type { Metadata } from "next";
import Link from "next/link";
import Image from "next/image";
import { getPublishedArticles } from "@/lib/strapi";
import { selectHomepageWithLatest, APPROVED_HOMEPAGE_LABELS } from "@/lib/homepage";
import { effectiveDisplayDate } from "@/lib/publication-dates";
import { cardImageFor } from "@/lib/images";
import { categoryForSlug } from "@/lib/categories";

import "./homepage-refresh.css";

export const revalidate = 300;

const HOME_TITLE = "Nomadomics | Live Well Abroad";
const HOME_DESCRIPTION = "Independent guides to living abroad: destinations, travel logistics, remote work, and managing money across borders.";

export const metadata: Metadata = {
  title: { absolute: HOME_TITLE },
  description: HOME_DESCRIPTION,
  openGraph: {
    siteName: "Nomadomics",
    type: "website",
    url: "/",
    title: HOME_TITLE,
    description: HOME_DESCRIPTION,
  },
  twitter: {
    card: "summary_large_image",
    title: HOME_TITLE,
    description: HOME_DESCRIPTION,
    images: ["/homepage/remote-work-mediterranean.png"],
  },
};


const topics = [
  ["cities", "Cities"], ["travel", "Travel"], ["gear", "Gear & Tools"],
  ["banking", "Banking"], ["taxes", "Taxes"],
] as const;

export default async function HomePage() {
  const shippedCovers = new Set<string>(JSON.parse(process.env.HOMEPAGE_CARD_SLUGS ?? "[]"));
  const { lead, latest, more } = selectHomepageWithLatest(await getPublishedArticles(),
    slug => shippedCovers.has(slug));
  const published = lead ? effectiveDisplayDate(lead) : null;
  const date = published ? new Date(published) : null;
  const label = date && !Number.isNaN(date.getTime())
    ? new Intl.DateTimeFormat("en-US", { month: "short", day: "numeric", year: "numeric", timeZone: "UTC" }).format(date)
    : null;
  return (
    <div className="wrap home-refresh">
      {lead && (
        <Link href={`/${lead.slug}`} className="feature" data-guide="backup">
          <div className="feature-media">
            <Image src={cardImageFor(lead.slug)} alt="Travel data backup guide cover" width={1600} height={1000} sizes="(max-width: 760px) 100vw, 680px" priority />
          </div>
          <div className="feature-text">
            <div className="kicker">Recommended</div>
            <h1>{lead.title.replaceAll("'", "’")}</h1>
            <div className="date"><span>Gear &amp; Tools</span>{label && <><span className="dot" /><time dateTime={date!.toISOString()}>{label}</time></>}</div>
            <p>Protect important files with a practical 3-2-1 backup plan, even on slow internet.</p>
            <span className="read">Read the guide <b className="arrow" aria-hidden="true">→</b></span>
          </div>
        </Link>
      )}
      <div className="rule" />
      <section aria-labelledby="more">
        <div className="section-head">
          {lead ? <h2 id="more">More to read</h2> : <h1 id="more">More to read</h1>}
          <Link href="#topics">Browse topics →</Link>
        </div>
        <div className="grid">
          {[...(latest ? [latest] : []), ...more].map(article => (
            <Link className={article.slug === latest?.slug ? "article latest-article" : "article"} key={article.slug} href={`/${article.slug}`} data-guide={article.slug}>
              <div className="thumb">
                <Image src={cardImageFor(article.slug)} alt={article.title} width={1600} height={900} sizes="(max-width: 760px) 100px, 390px" />
              </div>
              <div className="info">
                <div className="card-kickers">{article.slug === latest?.slug && <span className="latest-label">Latest article</span>}<span className="category">{APPROVED_HOMEPAGE_LABELS[article.slug] ?? categoryForSlug(article.slug).name}</span></div>
                <h3>{article.slug === "coffee-shop-work-etiquette-digital-nomads" ? article.title.replace(/: The Unwritten Rules$/, "") : article.title}</h3>
              </div>
            </Link>
          ))}
        </div>
      </section>
      <section className="topics" id="topics">
        <h2>Browse topics</h2>
        <div className="topic-list">
          {topics.map(([slug, name]) => <Link key={slug} href={`/category/${slug}`}>{name}</Link>)}
        </div>
      </section>
    </div>
  );
}
