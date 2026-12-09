"use client";

import * as React from "react";
import Link from "next/link";
import Image from "next/image";
import { usePathname } from "next/navigation";
import { Mail, Facebook, ArrowUpRight } from "lucide-react";

import { SITE, FOOTER_COLUMNS, NAV_ITEMS } from "@/lib/site-data";

export function Footer() {
  const pathname = usePathname();
  const isHome = pathname === "/";
  const year = new Date().getFullYear();

  const resolveHref = (href: string) =>
    href.startsWith("#") && !isHome ? `/${href}` : href;

  return (
    <footer className="relative bg-[#050810] border-t border-white/5 text-white">
      <div className="container mx-auto px-4 sm:px-6 lg:px-8 py-16 lg:py-20">
        <div className="grid gap-10 lg:gap-8 lg:grid-cols-12">
          {/* Brand block */}
          <div className="lg:col-span-4">
            <Link href="/" className="flex items-center gap-2.5">
              <span className="relative inline-flex h-10 w-10 overflow-hidden rounded-lg ring-1 ring-white/10">
                <Image
                  src={SITE.logoSquareUrl}
                  alt={`${SITE.name} — ${SITE.tagline}`}
                  fill
                  sizes="40px"
                  className="object-cover"
                />
              </span>
              <span className="font-display text-xl font-bold tracking-tight text-white">
                {SITE.name}
              </span>
            </Link>
            <p className="mt-3 text-sm font-medium text-white/70">
              {SITE.tagline}
            </p>
            <p className="mt-3 text-sm text-white/60 leading-relaxed max-w-sm">
              {SITE.description}
            </p>

            <div className="mt-6 flex items-center gap-3">
              <a
                href={`mailto:${SITE.email}`}
                className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-white/10 bg-white/5 text-white/70 hover:text-white hover:border-white/20 transition-colors"
                aria-label="Email us"
              >
                <Mail className="h-4 w-4" />
              </a>
              <a
                href={SITE.facebook}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-white/10 bg-white/5 text-white/70 hover:text-white hover:border-white/20 transition-colors"
                aria-label="Visit our Facebook page"
              >
                <Facebook className="h-4 w-4" />
              </a>
            </div>
          </div>

          {/* Link columns */}
          <div className="lg:col-span-8 grid grid-cols-2 md:grid-cols-3 gap-8">
            {FOOTER_COLUMNS.map((col) => (
              <div key={col.title}>
                <h4 className="text-xs font-semibold uppercase tracking-[0.18em] text-white/40">
                  {col.title}
                </h4>
                <ul className="mt-4 space-y-3">
                  {col.links.map((link) => (
                    <li key={`${col.title}-${link.label}`}>
                      <Link
                        href={resolveHref(link.href)}
                        className="text-sm text-white/70 hover:text-white transition-colors"
                      >
                        {link.label}
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>

        {/* Bottom bar */}
        <div className="mt-12 pt-8 border-t border-white/5 flex flex-col sm:flex-row items-center justify-between gap-4">
          <p className="text-xs text-white/50">
            © {year} {SITE.legalName}. Crazy enough to build the impossible.
          </p>
          <div className="flex items-center gap-6">
            <nav className="flex flex-wrap items-center gap-x-5 gap-y-2">
              {NAV_ITEMS.map((item) => (
                <Link
                  key={item.href}
                  href={resolveHref(item.href)}
                  className="text-xs text-white/50 hover:text-white transition-colors"
                >
                  {item.label}
                </Link>
              ))}
            </nav>
            <Link
              href={resolveHref("#contact")}
              className="inline-flex items-center gap-1 text-xs font-medium text-white/80 hover:text-white"
            >
              Start a project
              <ArrowUpRight className="h-3 w-3" />
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
