"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { CATEGORIES } from "@/lib/categories";
import { Globe } from "./Icons";

export default function SiteFooter() {

  const pathname = usePathname();
  if (pathname === "/") {
    return (
      <footer>
        <div className="wrap footer">
          <span>Nomadomics · Independent field notes</span>
          <nav aria-label="Policies">
            <Link href="/editorial">Editorial</Link>
            <Link href="/privacy">Privacy</Link>
            <Link href="/disclosure">Disclosure</Link>
          </nav>
        </div>
        <div className="wrap home-disclosure">
          <p><strong>Advertiser Disclosure:</strong>{" "}Nomadomics is reader-supported. When you buy through links on our site we may earn an affiliate commission at no extra cost to you. This never influences our rankings or recommendations.{" "}<Link href="/editorial">Read our editorial policy</Link>.</p>
        </div>
      </footer>
    );
  }

  return (
    <footer className="border-t border-ink-100 bg-ink-50">
      <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6">
        <div className="grid gap-10 md:grid-cols-4">
          <div className="md:col-span-2">
            <Link href="/" className="flex items-center gap-2">
              <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-brand-600 text-white">
                <Globe className="h-5 w-5" />
              </span>
              <span className="font-display text-xl font-bold tracking-tight text-ink-950">
                Nomad<span className="text-brand-600">omics</span>
              </span>
            </Link>
            <p className="mt-4 max-w-sm text-sm leading-6 text-ink-600">
              Practical guides to destinations, logistics, and money for people
              building a life across borders.
            </p>
          </div>

          <div>
            <h3 className="text-sm font-semibold uppercase tracking-wider text-ink-900">
              Topics
            </h3>
            <ul className="mt-4 space-y-2">
              {CATEGORIES.map((category) => (
                <li key={category.slug}>
                  <Link
                    href={`/category/${category.slug}`}
                    className="text-sm text-ink-600 hover:text-brand-700"
                  >
                    {category.name}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h3 className="text-sm font-semibold uppercase tracking-wider text-ink-900">
              Site
            </h3>
            <ul className="mt-4 space-y-2">
              <li>
                <Link href="/editorial" className="text-sm text-ink-600 hover:text-brand-700">
                  About &amp; editorial policy
                </Link>
              </li>
              <li>
                <Link href="/privacy" className="text-sm text-ink-600 hover:text-brand-700">
                  Privacy policy
                </Link>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-10 border-t border-ink-200 pt-6">
          <p className="text-xs leading-5 text-ink-500">
            <strong className="font-semibold text-ink-700">Advertiser Disclosure:</strong>{" "}
            Nomadomics is reader-supported. When you buy through links on our
            site we may earn an affiliate commission at no extra cost to you.
            This never influences our rankings or recommendations.{" "}
            <Link href="/editorial" className="underline hover:text-ink-700">
              Read our editorial policy
            </Link>
            .
          </p>
          <p className="mt-3 text-xs text-ink-400">
            © {new Date().getFullYear()} Nomadomics. All rights reserved.
          </p>
        </div>
      </div>
    </footer>
  );
}
