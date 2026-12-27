"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { usePathname } from "next/navigation";
import { CATEGORIES } from "@/lib/categories";
import { Menu, X } from "./Icons";

/**
 * Site header with a mobile menu. The homepage owns the single intent bridge;
 * header and menu remain navigation-only so readers do not see duplicate CTAs.
 */
export default function SiteHeader() {
  const pathname = usePathname();
  const [openedFor, setOpenedFor] = useState<string | null>(null);
  const open = openedFor === pathname;
  const homeMenuButton = useRef<HTMLButtonElement>(null);
  const toggle = () => setOpenedFor(open ? null : pathname);

  useEffect(() => {
    if (!open) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setOpenedFor(null);
        if (pathname === "/") homeMenuButton.current?.focus();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, pathname]);


  if (pathname === "/") {
    const topicOrder = ["cities", "travel", "gear", "banking", "taxes"];
    const topics = topicOrder.map(slug => CATEGORIES.find(c => c.slug === slug)!);
    return (
      <header>
        <div className="wrap header">
          <Link href="/" className="logo nomad-brand-link" aria-label="Nomadomics home">
            <span className="logo-icon"><Image src="/brand/cutout-n-64.png" width={32} height={32} alt="" className="nomad-logo-animated" unoptimized /></span>
            <span>Nomad<b>omics</b></span>
          </Link>
          <nav className="nav" aria-label="Topics">
            {topics.map(category => <Link key={category.slug} href={`/category/${category.slug}`}>{category.name}</Link>)}
          </nav>
          <Link className="nav" href="/editorial">About</Link>
          <button type="button" id="menu" ref={homeMenuButton} onClick={toggle} aria-expanded={open} aria-controls="mobile" aria-label={open ? "Close menu" : "Open menu"}>{open ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}</button>
        </div>
        <nav id="mobile" className={open ? "open" : ""} aria-label="Mobile topics">
          {topics.map(category => <Link key={category.slug} href={`/category/${category.slug}`}>{category.name}</Link>)}
          <Link href="/editorial">About</Link>
        </nav>
      </header>
    );
  }

  return (
    <header className="sticky top-0 z-50 border-b border-ink-100 bg-white/90 backdrop-blur">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4 sm:px-6">
        <Link href="/" className="flex items-center gap-2 nomad-brand-link" aria-label="Nomadomics home">
          <span className="flex h-8 w-8 items-center justify-center"><Image src="/brand/cutout-n-64.png" width={32} height={32} alt="" className="nomad-logo-animated" unoptimized /></span>
          <span className="font-display text-xl font-bold tracking-tight text-ink-950">
            Nomad<span className="text-brand-600">omics</span>
          </span>
        </Link>

        <nav className="hidden items-center gap-1 md:flex" aria-label="Primary">
          {CATEGORIES.map((category) => (
            <Link
              key={category.slug}
              href={`/category/${category.slug}`}
              className="rounded-md px-3 py-2 text-sm font-medium text-ink-700 transition-colors hover:bg-ink-50 hover:text-ink-950"
            >
              {category.name}
            </Link>
          ))}
        </nav>

        <div className="flex items-center gap-2">
          <Link
            href="/editorial"
            className="hidden rounded-md px-3 py-2 text-sm font-medium text-ink-700 transition-colors hover:bg-ink-50 hover:text-ink-950 lg:inline-block"
          >
            About
          </Link>
          <button
            type="button"
            onClick={toggle}
            aria-label={open ? "Close menu" : "Open menu"}
            aria-expanded={open}
            aria-controls="mobile-nav"
            className="-mr-1 flex h-11 w-11 items-center justify-center rounded-lg text-ink-700 transition-colors hover:bg-ink-50 md:hidden"
          >
            {open ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
          </button>
        </div>
      </div>

      {open && (
        <nav
          id="mobile-nav"
          aria-label="Primary (mobile)"
          className="border-t border-ink-100 bg-white md:hidden"
        >
          <ul className="mx-auto max-w-6xl px-4 py-1 sm:px-6">
            {CATEGORIES.map((category) => (
              <li key={category.slug} className="border-b border-ink-100">
                <Link
                  href={`/category/${category.slug}`}
                  className="flex min-h-[44px] items-center text-base font-medium text-ink-800 hover:text-brand-700"
                >
                  {category.name}
                </Link>
              </li>
            ))}
            <li>
              <Link
                href="/editorial"
                className="flex min-h-[44px] items-center text-base font-medium text-ink-800 hover:text-brand-700"
              >
                About
              </Link>
            </li>
          </ul>
        </nav>
      )}
    </header>
  );
}
