import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, ExternalLink, Smartphone } from "lucide-react";

import {
  APPS,
  APPS_SITE_URL,
  hasValidPlayStoreUrl,
  isTodoValue,
} from "@/data/apps";
import { Header } from "@/components/site/header";
import { Footer } from "@/components/site/footer";
import { AppIcon } from "@/components/site/app-icon";
import { AppStatusBadge } from "@/components/site/app-status-badge";
import { Button } from "@/components/ui/button";

const PAGE_TITLE = "Android Apps | UDVRANTO";
const PAGE_DESCRIPTION =
  "Explore useful Android apps designed and engineered by UDVRANTO — crafted for everyday reliability, speed, and simplicity.";
const CANONICAL_URL = `${APPS_SITE_URL}/apps`;

export const metadata: Metadata = {
  title: {
    absolute: PAGE_TITLE,
  },
  description: PAGE_DESCRIPTION,
  alternates: {
    canonical: CANONICAL_URL,
  },
  openGraph: {
    title: PAGE_TITLE,
    description: PAGE_DESCRIPTION,
    url: CANONICAL_URL,
    siteName: "UDVRANTO",
    type: "website",
    images: [
      {
        url: "/logos/udvranto-logo-square.png",
        width: 1254,
        height: 1254,
        alt: "UDVRANTO Android Apps",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: PAGE_TITLE,
    description: PAGE_DESCRIPTION,
    images: ["/logos/udvranto-logo-square.png"],
  },
  robots: {
    index: true,
    follow: true,
  },
};

export default function AppsIndexPage() {
  return (
    <div className="min-h-screen flex flex-col bg-white">
      <Header />
      <main className="flex-1">
        {/* Hero */}
        <section className="relative bg-hero-radial overflow-hidden pt-28 pb-16 lg:pt-36 lg:pb-24">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 overflow-hidden"
          >
            <div className="absolute -top-32 -left-20 h-[24rem] w-[24rem] rounded-full bg-cyan-500/20 blur-[120px] animate-aurora" />
            <div className="absolute top-24 -right-20 h-[26rem] w-[26rem] rounded-full bg-blue-600/20 blur-[120px] animate-aurora" />
          </div>
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 bg-grid opacity-50"
          />

          <div className="container relative mx-auto px-4 sm:px-6 lg:px-8">
            <div className="max-w-3xl">
              <div className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/5 px-3.5 py-1.5 text-xs font-medium uppercase tracking-[0.18em] text-white/80 backdrop-blur">
                <Smartphone
                  className="h-3.5 w-3.5 text-brand-teal"
                  aria-hidden="true"
                />
                <span>UDVRANTO Apps</span>
              </div>
              <h1 className="mt-6 font-display text-4xl sm:text-5xl lg:text-6xl font-bold tracking-tight text-white text-balance leading-[1.08]">
                Useful{" "}
                <span className="text-brand-gradient">Android apps</span> built
                by UDVRANTO.
              </h1>
              <p className="mt-5 max-w-2xl text-base sm:text-lg text-white/75 text-pretty leading-relaxed">
                Alongside client product engineering, UDVRANTO designs and ships
                focused Android apps built to solve everyday problems cleanly.
              </p>
            </div>
          </div>

          <div
            aria-hidden="true"
            className="pointer-events-none absolute bottom-0 inset-x-0 h-16 bg-gradient-to-b from-transparent to-white"
          />
        </section>

        {/* Apps Grid */}
        <section
          aria-labelledby="all-apps-heading"
          className="relative bg-section-soft py-16 lg:py-24"
        >
          <div className="container mx-auto px-4 sm:px-6 lg:px-8">
            <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4 mb-10">
              <div>
                <h2
                  id="all-apps-heading"
                  className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-slate-900"
                >
                  All Apps
                </h2>
                <p className="mt-1 text-sm text-slate-600">
                  {APPS.length} Android apps in our catalog
                </p>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {APPS.map((app) => {
                const canLinkPlayStore = hasValidPlayStoreUrl(app);
                const taglineIsTodo = isTodoValue(app.tagline);
                const categoryIsTodo = isTodoValue(app.category);

                return (
                  <article
                    key={app.slug}
                    className="group relative flex flex-col rounded-2xl bg-white border border-slate-200/80 p-6 lg:p-7 transition-all hover:-translate-y-1 hover:shadow-xl hover:shadow-slate-200/60 hover:border-slate-300"
                  >
                    <div
                      aria-hidden="true"
                      className="pointer-events-none absolute inset-x-0 top-0 h-1 rounded-t-2xl bg-brand-gradient opacity-0 group-hover:opacity-100 transition-opacity"
                    />

                    <div className="flex items-start justify-between gap-4">
                      <div className="flex items-center gap-4 min-w-0">
                        <AppIcon app={app} size="md" />
                        <div className="min-w-0">
                          <h3 className="font-display text-xl font-bold tracking-tight text-slate-900 truncate">
                            {app.name}
                          </h3>
                          <p className="mt-0.5 text-xs font-medium text-slate-500">
                            {app.platform}
                            {!categoryIsTodo ? ` · ${app.category}` : ""}
                          </p>
                        </div>
                      </div>
                      <AppStatusBadge status={app.status} className="shrink-0" />
                    </div>

                    <p className="mt-5 text-sm sm:text-base text-slate-600 leading-relaxed flex-1">
                      {taglineIsTodo ? (
                        <span className="inline-flex items-center rounded-md border border-slate-200 bg-slate-50 px-2 py-0.5 font-mono text-xs text-slate-600">
                          {app.tagline}
                        </span>
                      ) : (
                        app.tagline
                      )}
                    </p>

                    <div className="mt-6 pt-5 border-t border-slate-100 flex flex-wrap items-center gap-3">
                      <Button
                        asChild
                        size="sm"
                        className="bg-brand-gradient text-white hover:opacity-90 border-0 focus-visible:ring-2 focus-visible:ring-brand-purple"
                      >
                        <Link href={`/apps/${app.slug}`}>
                          View app
                          <ArrowRight className="h-4 w-4" aria-hidden="true" />
                        </Link>
                      </Button>

                      {canLinkPlayStore && app.playStoreUrl && (
                        <Button
                          asChild
                          size="sm"
                          variant="outline"
                          className="border-slate-200 text-slate-800 hover:bg-slate-50 focus-visible:ring-2 focus-visible:ring-brand-purple"
                        >
                          <a
                            href={app.playStoreUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                          >
                            Get it on Google Play
                            <ExternalLink
                              className="h-3.5 w-3.5"
                              aria-hidden="true"
                            />
                          </a>
                        </Button>
                      )}
                    </div>
                  </article>
                );
              })}
            </div>
          </div>
        </section>
      </main>
      <Footer />
    </div>
  );
}
