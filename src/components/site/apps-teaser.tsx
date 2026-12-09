import Link from "next/link";
import { ArrowRight, ArrowUpRight } from "lucide-react";

import { APPS, isTodoValue } from "@/data/apps";
import { AppIcon } from "@/components/site/app-icon";
import { AppStatusBadge } from "@/components/site/app-status-badge";
import { Button } from "@/components/ui/button";

export function AppsTeaser() {
  const featuredApps = APPS.slice(0, 3);

  return (
    <section
      aria-labelledby="our-apps-heading"
      className="relative bg-white py-16 lg:py-20 border-t border-slate-100"
    >
      <div className="container mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-6 mb-10">
          <div className="max-w-2xl">
            <div className="inline-flex items-center gap-2 rounded-full border border-slate-200 bg-white px-3 py-1 text-xs font-medium uppercase tracking-[0.18em] text-slate-600">
              <span className="h-1.5 w-1.5 rounded-full bg-brand-gradient" />
              Our Apps
            </div>
            <h2
              id="our-apps-heading"
              className="mt-4 font-display text-2xl sm:text-3xl lg:text-4xl font-bold tracking-tight text-slate-900 leading-[1.15]"
            >
              Android apps built{" "}
              <span className="text-brand-gradient">in-house</span>
            </h2>
          </div>

          <Button
            asChild
            variant="outline"
            className="border-slate-200 text-slate-700 hover:bg-slate-50 self-start sm:self-end"
          >
            <Link href="/apps">
              View all apps
              <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </Button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-5 lg:gap-6">
          {featuredApps.map((app) => (
            <Link
              key={app.slug}
              href={`/apps/${app.slug}`}
              className="group relative flex flex-col rounded-2xl border border-slate-200/80 bg-white p-6 transition-all hover:-translate-y-1 hover:shadow-xl hover:shadow-slate-200/60 hover:border-slate-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-purple focus-visible:ring-offset-2"
            >
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-x-0 top-0 h-1 rounded-t-2xl bg-brand-gradient opacity-0 group-hover:opacity-100 transition-opacity"
              />
              <div className="flex items-start justify-between gap-3">
                <AppIcon app={app} size="sm" />
                <AppStatusBadge status={app.status} />
              </div>

              <h3 className="mt-5 font-display text-lg font-bold tracking-tight text-slate-900">
                {app.name}
              </h3>
              <p className="mt-2 text-sm text-slate-600 leading-relaxed flex-1">
                {isTodoValue(app.tagline) ? (
                  <span className="font-mono text-xs text-slate-500">
                    {app.tagline}
                  </span>
                ) : (
                  app.tagline
                )}
              </p>

              <div className="mt-5 pt-4 border-t border-slate-100 flex items-center justify-between text-sm font-medium text-slate-900">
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
  );
}
