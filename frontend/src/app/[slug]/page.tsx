import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import {
  getArticleBySlug,
  getPublishedSlugs,
  getPublishedArticles,
  readingTimeMinutes,
} from "@/lib/strapi";
import { publicDateFields } from "@/lib/publication-dates";
import { categoryForSlug, legacyCategoryForSlug } from "@/lib/categories";
import { articleOffersFor, isMonetized } from "@/lib/offers";
import { renderBody } from "@/components/renderBody";
import QuickVerdict from "@/components/QuickVerdict";
import ComparisonTable from "@/components/ComparisonTable";
import StickyOfferBar from "@/components/StickyOfferBar";
import ProsCons from "@/components/ProsCons";
import TableOfContents from "@/components/TableOfContents";
import ReadingProgress from "@/components/ReadingProgress";
import AdvertiserDisclosure from "@/components/AdvertiserDisclosure";
import ArticleCard from "@/components/ArticleCard";
import { ogImageFor, cardImageFor } from "@/lib/images";
import { titledWithBrand } from "@/lib/seo";
import Image from "next/image";
import { Clock, ChevronRight } from "@/components/Icons";

export const revalidate = 300;
// Only build-verified published slugs may resolve. Publishing also ships its
// cover-art commit, which triggers the deployment that adds a new static path.
// This keeps typoed URLs as real HTTP 404s rather than streamed soft 404s.
export const dynamicParams = false;

const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000";

export async function generateStaticParams() {
  const slugs = await getPublishedSlugs();
  return slugs.map((slug) => ({ slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const article = await getArticleBySlug(slug);
  if (!article) return {};

  const title = article.metaTitle ?? article.title;
  const description = article.metaDescription ?? article.excerpt ?? undefined;
  const url = `${SITE_URL}/${article.slug}`;

  // Meta titles are authored to a ~60-character SERP budget. The layout's
  // "%s · Nomadomics" template pushes four of them to 65-73 characters, which
  // truncates the headline itself in results — so the brand suffix is only
  // spent when it still fits (it also appears in og:site_name and JSON-LD).
  return {
    title: { absolute: titledWithBrand(title) },
    description,
    alternates: { canonical: url },
    openGraph: {
      title,
      description,
      url,
      type: "article",
      publishedTime: publicDateFields(article).published ?? undefined,
      modifiedTime: article.updatedAt,
      images: [{ url: ogImageFor(article.slug), width: 1200, height: 630, alt: title }],
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: [ogImageFor(article.slug)],
    },
  };
}

function formatDate(iso: string | null): string | null {
  if (!iso) return null;
  return new Date(iso).toLocaleDateString("en-US", {
    year: "numeric",
    month: "long",
    day: "numeric",
  });
}

export default async function ArticlePage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const article = await getArticleBySlug(slug);
  if (!article) notFound();

  const category = categoryForSlug(article.slug);
  const legacyCategory = legacyCategoryForSlug(article.slug);
  const { commercial, stickyOffer } = articleOffersFor(article.slug, legacyCategory.slug);
  const { content, toc } = renderBody(article.bodyMarkdown);
  const mins = readingTimeMinutes(article.bodyMarkdown);
  const dates = publicDateFields(article);
  const published = formatDate(dates.published);
  const modified = formatDate(dates.modified);

  // Related articles: same category first, then newest
  const all = await getPublishedArticles();
  const related = all
    .filter((a) => a.slug !== article.slug)
    .sort((a, b) => {
      const ac = legacyCategoryForSlug(a.slug).slug === legacyCategory.slug ? 0 : 1;
      const bc = legacyCategoryForSlug(b.slug).slug === legacyCategory.slug ? 0 : 1;
      return ac - bc;
    })
    .slice(0, 3);

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "BlogPosting",
    headline: article.title,
    description: article.metaDescription ?? article.excerpt ?? undefined,
    datePublished: dates.published ?? undefined,
    dateModified: article.updatedAt,
    mainEntityOfPage: `${SITE_URL}/${article.slug}`,
    author: article.author
      ? {
          "@type": "Person",
          name: article.author.name,
          url: `${SITE_URL}/author/${article.author.slug}`,
          ...(article.author.role ? { jobTitle: article.author.role } : {}),
        }
      : { "@type": "Organization", name: "Nomadomics" },
    publisher: { "@type": "Organization", name: "Nomadomics" },
    ...(commercial?.quickVerdict && isMonetized(commercial.quickVerdict.offer.href)
      ? {
          review: {
            "@type": "Review",
            reviewRating: {
              "@type": "Rating",
              ratingValue: commercial.quickVerdict.score,
              bestRating: 10,
            },
            itemReviewed: {
              "@type": "Product",
              name: commercial.quickVerdict.offer.name,
            },
          },
        }
      : {}),
  };

  return (
    <>
      <ReadingProgress />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />

      <article className="mx-auto max-w-6xl px-4 py-8 sm:px-6">
        {/* Breadcrumb */}
        <nav aria-label="Breadcrumb" className="mb-6 flex items-center gap-1.5 text-sm text-ink-500">
          <Link href="/" className="hover:text-brand-700">Home</Link>
          <ChevronRight className="h-3.5 w-3.5" />
          <Link href={`/category/${category.slug}`} className="hover:text-brand-700">
            {category.name}
          </Link>
          <ChevronRight className="h-3.5 w-3.5" />
          <span className="truncate text-ink-700">{article.title}</span>
        </nav>

        <div className="lg:grid lg:grid-cols-[minmax(0,1fr)_16rem] lg:gap-12">
          {/* Main column */}
          <div className="max-w-3xl">
            <header>
              <span className="rounded-full bg-brand-50 px-3 py-1 text-xs font-bold uppercase tracking-wide text-brand-700">
                {category.name}
              </span>
              <h1 className="mt-4 font-display text-3xl font-bold leading-tight tracking-tight text-ink-950 sm:text-4xl">
                {article.title}
              </h1>
              {article.excerpt && (
                <p className="mt-4 text-lg leading-8 text-ink-600">{article.excerpt}</p>
              )}
              <div className="mt-5 flex flex-wrap items-center gap-x-4 gap-y-2 text-sm text-ink-500">
                {article.author && (
                  <span>
                    By{" "}
                    <Link
                      href={`/author/${article.author.slug}`}
                      rel="author"
                      className="font-medium text-ink-700 hover:text-brand-700"
                    >
                      {article.author.name}
                    </Link>
                    {article.author.role ? <>, {article.author.role}</> : null}
                  </span>
                )}
                <span className="flex items-center gap-1.5">
                  <Clock className="h-4 w-4" />
                  {mins} min read
                </span>
                {published && <span>{dates.displayLabel} {published}</span>}
                {dates.showSeparateDates && modified && <span>Updated {modified}</span>}
                <AdvertiserDisclosure />
              </div>
            </header>

            {/* Hero: the article's own cover art. It was generated for every
                article but only ever shown as og:image and on homepage cards,
                so long articles opened on a wall of text. */}
            <figure className="mt-8 overflow-hidden rounded-2xl border border-ink-200 bg-brand-50">
              <Image
                src={cardImageFor(article.slug)}
                alt={article.title}
                width={1200}
                height={630}
                priority
                sizes="(max-width: 768px) 100vw, 768px"
                className="h-auto w-full"
              />
            </figure>

            {commercial?.quickVerdict && (
              <QuickVerdict verdict={commercial.quickVerdict} slug={article.slug} />
            )}

            {/* Body */}
            <div className={`article-body mt-8${article.slug === "multi-currency-accounts" ? " [&>p]:[overflow-wrap:anywhere]" : article.slug === "europe-night-trains-guide" ? " [&>ul>li>a]:[overflow-wrap:anywhere]" : ""}`} style={article.slug === "best-vpns-for-traveling" ? { overflowWrap: "anywhere" } : undefined}>{content}</div>

            {commercial?.comparison && (
              <ComparisonTable table={commercial.comparison} slug={article.slug} />
            )}
            {(commercial?.pros || commercial?.cons) && (
              <ProsCons pros={commercial.pros ?? []} cons={commercial.cons ?? []} />
            )}

            {/* Related */}
            {related.length > 0 && (
              <section className="mt-16 border-t border-ink-100 pt-10">
                <h2 className="mb-6 font-display text-2xl font-bold text-ink-950">
                  Keep reading
                </h2>
                <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
                  {related.map((a) => (
                    <ArticleCard key={a.documentId} article={a} />
                  ))}
                </div>
              </section>
            )}
          </div>

          {/* Sidebar TOC (desktop) */}
          <aside className="mt-10 hidden lg:mt-0 lg:block">
            <div className="sticky top-24">
              <TableOfContents items={toc} />
            </div>
          </aside>
        </div>
      </article>

      {stickyOffer && <StickyOfferBar offer={stickyOffer} slug={article.slug} />}
    </>
  );
}
