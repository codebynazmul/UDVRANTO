import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  ExternalLink,
  Smartphone,
} from "lucide-react";

import {
  APPS,
  APPS_SITE_URL,
  getAppBySlug,
  hasValidIcon,
  hasValidPlayStoreUrl,
  isTodoValue,
  type AppItem,
} from "@/data/apps";
import { Header } from "@/components/site/header";
import { Footer } from "@/components/site/footer";
import { AppIcon } from "@/components/site/app-icon";
import { AppStatusBadge } from "@/components/site/app-status-badge";
import { Button } from "@/components/ui/button";

type AppDetailPageProps = {
  params: Promise<{ slug: string }>;
};

export const dynamicParams = true;

export function generateStaticParams() {
  return APPS.map((app) => ({ slug: app.slug }));
}

function getSchemaApplicationCategory(category: string): string {
  const normalized = category.toLowerCase();
  if (normalized.includes("music") || normalized.includes("audio")) {
    return "MultimediaApplication";
  }
  if (normalized.includes("education")) {
    return "EducationalApplication";
  }
  if (normalized.includes("game")) {
    return "GameApplication";
  }
  return "UtilitiesApplication";
}

function buildPageTitle(app: AppItem): string {
  if (!isTodoValue(app.tagline)) {
    const cleanTagline = app.tagline.replace(/\.$/, "");
    return `${app.name} - ${cleanTagline} | UDVRANTO`;
  }
  return `${app.name} - Android App | UDVRANTO`;
}

function buildMetaDescription(app: AppItem): string {
  if (!isTodoValue(app.description)) {
    return app.description;
  }
  return `${app.name} is an Android app by UDVRANTO.`;
}

export async function generateMetadata({
  params,
}: AppDetailPageProps): Promise<Metadata> {
  const { slug } = await params;
  const app = getAppBySlug(slug);

  if (!app) {
    return {
      title: {
        absolute: "App Not Found | UDVRANTO",
      },
      robots: {
        index: false,
        follow: false,
      },
    };
  }

  const title = buildPageTitle(app);
  const description = buildMetaDescription(app);
  const canonicalUrl = `${APPS_SITE_URL}/apps/${app.slug}`;
  const ogImage = hasValidIcon(app)
    ? app.icon
    : "/logos/udvranto-logo-square.png";
  const shouldIndex = app.status !== "in-development";

  return {
    title: {
      absolute: title,
    },
    description,
    alternates: {
      canonical: canonicalUrl,
    },
    openGraph: {
      title,
      description,
      url: canonicalUrl,
      siteName: "UDVRANTO",
      type: "website",
      images: [
        {
          url: ogImage,
          alt: `${app.name} — ${app.platform} app by UDVRANTO`,
        },
      ],
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: [ogImage],
    },
    robots: {
      index: shouldIndex,
      follow: shouldIndex,
    },
  };
}

export default async function AppDetailPage({ params }: AppDetailPageProps) {
  const { slug } = await params;
  const app = getAppBySlug(slug);

  if (!app) {
    notFound();
  }

  const canLinkPlayStore = hasValidPlayStoreUrl(app);
  const otherApps = APPS.filter((item) => item.slug !== app.slug);
  const canonicalUrl = `${APPS_SITE_URL}/apps/${app.slug}`;

  const softwareApplicationJsonLd =
    app.status === "live"
      ? {
          "@context": "https://schema.org",
          "@type": "SoftwareApplication",
          name: app.name,
          description: buildMetaDescription(app),
          operatingSystem: app.platform,
          applicationCategory: getSchemaApplicationCategory(app.category),
          url: canonicalUrl,
          ...(canLinkPlayStore && app.playStoreUrl
            ? {
                downloadUrl: app.playStoreUrl,
                installUrl: app.playStoreUrl,
              }
            : {}),
          ...(hasValidIcon(app)
            ? {
                image: app.icon.startsWith("http")
                  ? app.icon
                  : `${APPS_SITE_URL}${app.icon}`,
              }
            : {}),
          publisher: {
            "@type": "Organization",
            name: "UDVRANTO",
            url: APPS_SITE_URL,
          },
          offers: {
            "@type": "Offer",
            price: "0",
            priceCurrency: "USD",
          },
        }
      : null;

  return (
    <div className="min-h-screen flex flex-col bg-white">
      <Header />
      <main className="flex-1">
        {softwareApplicationJsonLd && (
          <script
            type="application/ld+json"
            dangerouslySetInnerHTML={{
              __html: JSON.stringify(softwareApplicationJsonLd).replace(
                /</g,
                "\\u003c"
              ),
            }}
          />
        )}

        {/* App Hero */}
        <section className="relative bg-hero-radial overflow-hidden pt-28 pb-16 lg:pt-36 lg:pb-24">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 overflow-hidden"
          >
            <div className="absolute -top-32 -left-20 h-[24rem] w-[24rem] rounded-full bg-cyan-500/20 blur-[120px] animate-aurora" />
            <div className="absolute top-28 -right-20 h-[28rem] w-[28rem] rounded-full bg-blue-600/20 blur-[120px] animate-aurora" />
          </div>
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 bg-grid opacity-50"
          />

          <div className="container relative mx-auto px-4 sm:px-6 lg:px-8">
            <Link
              href="/apps"
              className="inline-flex items-center gap-2 text-sm font-medium text-white/75 hover:text-white transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-teal rounded-md px-1 py-0.5 -ml-1"
            >
              <ArrowLeft className="h-4 w-4" aria-hidden="true" />
              Back to all apps
            </Link>

            <div className="mt-8 flex flex-col sm:flex-row sm:items-center gap-6 lg:gap-8">
              <AppIcon
                app={app}
                size="lg"
                priority
                className="ring-white/15 shadow-2xl"
              />

              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-2.5">
                  <AppStatusBadge status={app.status} variant="dark" />
                  <span className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-white/5 px-2.5 py-0.5 text-xs font-medium text-white/80">
                    <Smartphone className="h-3 w-3" aria-hidden="true" />
                    {app.platform}
                  </span>
                  {!isTodoValue(app.category) && (
                    <span className="inline-flex items-center rounded-full border border-white/15 bg-white/5 px-2.5 py-0.5 text-xs font-medium text-white/70">
                      {app.category}
                    </span>
                  )}
                </div>

                <h1 className="mt-4 font-display text-3xl sm:text-5xl lg:text-6xl font-bold tracking-tight text-white text-balance leading-[1.08]">
                  {app.name}
                </h1>

                <p className="mt-4 max-w-2xl text-base sm:text-lg lg:text-xl text-white/75 text-pretty leading-relaxed">
                  {isTodoValue(app.tagline) ? (
                    <span className="inline-flex items-center rounded-md border border-white/15 bg-white/10 px-2.5 py-1 font-mono text-sm text-white/80">
                      {app.tagline}
                    </span>
                  ) : (
                    app.tagline
                  )}
                </p>

                <div className="mt-7 flex flex-wrap items-center gap-3">
                  {canLinkPlayStore && app.playStoreUrl ? (
                    <Button
                      asChild
                      size="lg"
                      className="bg-brand-gradient text-white hover:opacity-90 border-0 h-12 px-6 text-base focus-visible:ring-2 focus-visible:ring-brand-teal"
                    >
                      <a
                        href={app.playStoreUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                      >
                        Get it on Google Play
                        <ExternalLink className="h-4 w-4" aria-hidden="true" />
                      </a>
                    </Button>
                  ) : app.status === "live" ? (
                    <span
                      aria-disabled="true"
                      className="inline-flex items-center gap-2 rounded-lg border border-amber-400/30 bg-amber-500/15 px-5 py-3 text-sm font-medium text-amber-200 cursor-not-allowed select-none"
                    >
                      Get it on Google Play ({app.playStoreUrl ?? "TODO: confirm"})
                    </span>
                  ) : (
                    <span
                      aria-disabled="true"
                      className="inline-flex items-center gap-2 rounded-lg border border-white/15 bg-white/5 px-5 py-3 text-sm font-medium text-white/60 cursor-not-allowed select-none"
                    >
                      Coming soon
                    </span>
                  )}
                </div>
              </div>
            </div>
          </div>

          <div
            aria-hidden="true"
            className="pointer-events-none absolute bottom-0 inset-x-0 h-16 bg-gradient-to-b from-transparent to-white"
          />
        </section>

        {/* Description */}
        <section
          aria-labelledby="app-description-heading"
          className="bg-white py-14 lg:py-20"
        >
          <div className="container mx-auto px-4 sm:px-6 lg:px-8">
            <div className="max-w-3xl">
              <div className="inline-flex items-center gap-2 rounded-full border border-slate-200 bg-white px-3 py-1 text-xs font-medium uppercase tracking-[0.18em] text-slate-600">
                <span className="h-1.5 w-1.5 rounded-full bg-brand-gradient" />
                Overview
              </div>
              <h2
                id="app-description-heading"
                className="mt-4 font-display text-2xl sm:text-3xl font-bold tracking-tight text-slate-900"
              >
                About {app.name}
              </h2>
              <p className="mt-4 text-base lg:text-lg text-slate-600 leading-relaxed text-pretty">
                {isTodoValue(app.description) ? (
                  <span className="inline-flex items-center rounded-md border border-slate-200 bg-slate-50 px-2.5 py-1 font-mono text-sm text-slate-600">
                    {app.description}
                  </span>
                ) : (
                  app.description
                )}
              </p>
            </div>
          </div>
        </section>

        {/* Features */}
        <section
          aria-labelledby="app-features-heading"
          className="bg-section-soft py-14 lg:py-20 border-t border-slate-100"
        >
          <div className="container mx-auto px-4 sm:px-6 lg:px-8">
            <div className="max-w-3xl">
              <div className="inline-flex items-center gap-2 rounded-full border border-slate-200 bg-white px-3 py-1 text-xs font-medium uppercase tracking-[0.18em] text-slate-600">
                <span className="h-1.5 w-1.5 rounded-full bg-brand-gradient" />
                Features
              </div>
              <h2
                id="app-features-heading"
                className="mt-4 font-display text-2xl sm:text-3xl font-bold tracking-tight text-slate-900"
              >
                Key capabilities
              </h2>
            </div>

            <div className="mt-10 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5 lg:gap-6">
              {app.features.map((feature, index) => (
                <article
                  key={`${app.slug}-feature-${index}`}
                  className="group relative flex flex-col rounded-2xl bg-white border border-slate-200/80 p-6 transition-all hover:-translate-y-1 hover:shadow-xl hover:shadow-slate-200/60 hover:border-slate-300"
                >
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-x-0 top-0 h-1 rounded-t-2xl bg-brand-gradient opacity-0 group-hover:opacity-100 transition-opacity"
                  />
                  <span className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-slate-50 ring-1 ring-slate-200/70 text-brand-blue">
                    <CheckCircle2 className="h-5 w-5" aria-hidden="true" />
                  </span>
                  <h3 className="mt-4 font-display text-lg font-bold tracking-tight text-slate-900">
                    {isTodoValue(feature.title) ? (
                      <span className="font-mono text-sm font-medium text-slate-600">
                        {feature.title}
                      </span>
                    ) : (
                      feature.title
                    )}
                  </h3>
                  <p className="mt-2 text-sm text-slate-600 leading-relaxed">
                    {isTodoValue(feature.text) ? (
                      <span className="font-mono text-xs text-slate-500">
                        {feature.text}
                      </span>
                    ) : (
                      feature.text
                    )}
                  </p>
                </article>
              ))}
            </div>
          </div>
        </section>

        {/* Screenshots — rendered only if screenshots exist */}
        {app.screenshots.length > 0 && (
          <section
            aria-labelledby="app-screenshots-heading"
            className="bg-white py-14 lg:py-20 border-t border-slate-100"
          >
            <div className="container mx-auto px-4 sm:px-6 lg:px-8">
              <div className="max-w-3xl">
                <div className="inline-flex items-center gap-2 rounded-full border border-slate-200 bg-white px-3 py-1 text-xs font-medium uppercase tracking-[0.18em] text-slate-600">
                  <span className="h-1.5 w-1.5 rounded-full bg-brand-gradient" />
                  Preview
                </div>
                <h2
                  id="app-screenshots-heading"
                  className="mt-4 font-display text-2xl sm:text-3xl font-bold tracking-tight text-slate-900"
                >
                  Screenshots
                </h2>
              </div>

              <div className="mt-8 flex gap-5 overflow-x-auto snap-x snap-mandatory pb-4 scrollbar-thin">
                {app.screenshots.map((src, index) => (
                  <figure
                    key={`${app.slug}-screenshot-${index}`}
                    className="snap-start shrink-0 overflow-hidden rounded-2xl border border-slate-200 bg-slate-50 shadow-sm"
                  >
                    <Image
                      src={src}
                      alt={`${app.name} screenshot ${index + 1}`}
                      width={320}
                      height={640}
                      loading="lazy"
                      referrerPolicy="no-referrer"
                      className="h-[26rem] sm:h-[30rem] w-auto object-cover"
                    />
                  </figure>
                ))}
              </div>
            </div>
          </section>
        )}

        {/* App Footer Area (Privacy Policy link + Back to all apps) */}
        <section
          aria-label={`${app.name} legal and navigation links`}
          className="bg-white py-8 border-t border-slate-200/80"
        >
          <div className="container mx-auto px-4 sm:px-6 lg:px-8">
            <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
              <Link
                href="/apps"
                className="inline-flex items-center gap-2 text-sm font-medium text-slate-700 hover:text-slate-900 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-purple rounded-md"
              >
                <ArrowLeft className="h-4 w-4" aria-hidden="true" />
                Back to all apps
              </Link>

              <div className="flex flex-wrap items-center gap-x-6 gap-y-2 text-sm text-slate-600">
                <span>Platform: {app.platform}</span>
                <a
                  href={app.privacyUrl}
                  target="_blank"
                  rel="noopener"
                  className="inline-flex items-center gap-1.5 font-medium text-slate-900 underline underline-offset-4 decoration-slate-300 hover:text-brand-blue hover:decoration-brand-blue transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-purple rounded-md"
                >
                  Privacy Policy
                  <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                </a>
              </div>
            </div>
          </div>
        </section>

        {/* More Apps Strip */}
        {otherApps.length > 0 && (
          <section
            aria-labelledby="more-apps-heading"
            className="bg-section-soft py-14 lg:py-20 border-t border-slate-100"
          >
            <div className="container mx-auto px-4 sm:px-6 lg:px-8">
              <div className="flex items-end justify-between gap-4 mb-8">
                <h2
                  id="more-apps-heading"
                  className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-slate-900"
                >
                  More apps
                </h2>
                <Link
                  href="/apps"
                  className="inline-flex items-center gap-1 text-sm font-medium text-slate-700 hover:text-brand-blue transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-purple rounded-md"
                >
                  All apps
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </Link>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-5 lg:gap-6">
                {otherApps.map((other) => (
                  <Link
                    key={other.slug}
                    href={`/apps/${other.slug}`}
                    className="group relative flex flex-col rounded-2xl border border-slate-200/80 bg-white p-6 transition-all hover:-translate-y-1 hover:shadow-xl hover:shadow-slate-200/60 hover:border-slate-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-purple focus-visible:ring-offset-2"
                  >
                    <div
                      aria-hidden="true"
                      className="pointer-events-none absolute inset-x-0 top-0 h-1 rounded-t-2xl bg-brand-gradient opacity-0 group-hover:opacity-100 transition-opacity"
                    />
                    <div className="flex items-start justify-between gap-3">
                      <AppIcon app={other} size="sm" />
                      <AppStatusBadge status={other.status} />
                    </div>
                    <h3 className="mt-4 font-display text-lg font-bold tracking-tight text-slate-900">
                      {other.name}
                    </h3>
                    <p className="mt-1.5 text-sm text-slate-600 leading-relaxed flex-1">
                      {isTodoValue(other.tagline) ? (
                        <span className="font-mono text-xs text-slate-500">
                          {other.tagline}
                        </span>
                      ) : (
                        other.tagline
                      )}
                    </p>
                    <div className="mt-4 pt-4 border-t border-slate-100 inline-flex items-center gap-1.5 text-sm font-medium text-slate-900">
                      <span>View app</span>
                      <ArrowRight
                        className="h-4 w-4 text-slate-400 transition-transform group-hover:translate-x-0.5 group-hover:text-brand-blue"
                        aria-hidden="true"
                      />
                    </div>
                  </Link>
                ))}
              </div>
            </div>
          </section>
        )}
      </main>
      <Footer />
    </div>
  );
}
