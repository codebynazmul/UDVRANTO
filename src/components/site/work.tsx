"use client";

import * as React from "react";
import { motion } from "framer-motion";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";

import { CASE_STUDIES } from "@/lib/site-data";
import { SectionHeading } from "@/components/site/section-heading";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";

const accentClasses: Record<string, { ring: string; chip: string; glow: string }> = {
  purple: {
    ring: "group-hover:border-cyan-200",
    chip: "bg-cyan-100 text-cyan-700",
    glow: "from-cyan-500/15",
  },
  blue: {
    ring: "group-hover:border-blue-200",
    chip: "bg-blue-100 text-blue-700",
    glow: "from-blue-500/15",
  },
  teal: {
    ring: "group-hover:border-sky-200",
    chip: "bg-sky-100 text-sky-700",
    glow: "from-sky-500/15",
  },
};

export function Work() {
  return (
    <section id="work" className="relative bg-white py-20 lg:py-28 border-t border-slate-100">
      <div className="container mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col lg:flex-row lg:items-end lg:justify-between gap-6 mb-14">
          <SectionHeading
            align="left"
            eyebrow="Selected work"
            title={
              <>
                Products we are{" "}
                <span className="text-brand-gradient">proud of</span>
              </>
            }
            subtitle="A small sample of the platforms, apps and infrastructure we have shipped. Most of our work is under NDA — these are the stories we are allowed to tell."
            className="lg:max-w-2xl"
          />
          <Button
            asChild
            variant="outline"
            className="border-slate-200 text-slate-700 hover:bg-slate-50"
          >
            <Link href="#contact">
              Start your story
              <ArrowUpRight className="h-4 w-4" />
            </Link>
          </Button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-5 lg:gap-6">
          {CASE_STUDIES.map((caseStudy, i) => {
            const accent = accentClasses[caseStudy.accent];
            return (
              <motion.article
                key={caseStudy.id}
                initial={{ opacity: 0, y: 24 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: "-60px" }}
                transition={{ duration: 0.5, delay: i * 0.08 }}
                className={cn(
                  "group relative overflow-hidden rounded-2xl border border-slate-200 bg-slate-50 p-6 lg:p-8 transition-all hover:shadow-xl hover:shadow-slate-200/60",
                  accent.ring
                )}
              >
                <div
                  className={cn(
                    "pointer-events-none absolute -top-24 -right-24 h-48 w-48 rounded-full bg-gradient-to-br to-transparent blur-2xl opacity-0 group-hover:opacity-100 transition-opacity",
                    accent.glow
                  )}
                />

                <div className="flex items-start justify-between gap-4">
                  <div>
                    <span
                      className={cn(
                        "inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium",
                        accent.chip
                      )}
                    >
                      {caseStudy.industry}
                    </span>
                    <p className="mt-3 text-xs font-medium text-slate-500">
                      {caseStudy.client}
                    </p>
                  </div>
                  <div className="text-right">
                    <div
                      className={cn(
                        "font-display text-3xl lg:text-4xl font-bold bg-brand-gradient bg-clip-text text-transparent"
                      )}
                    >
                      {caseStudy.metric.value}
                    </div>
                    <div className="text-[11px] text-slate-500 mt-0.5">
                      {caseStudy.metric.label}
                    </div>
                  </div>
                </div>

                <h3 className="mt-5 font-display text-xl lg:text-2xl font-bold text-slate-900 tracking-tight text-balance">
                  {caseStudy.title}
                </h3>
                <p className="mt-3 text-sm lg:text-base text-slate-600 leading-relaxed text-pretty">
                  {caseStudy.summary}
                </p>

                <div className="mt-6 flex flex-wrap items-center gap-2">
                  {caseStudy.tags.map((tag) => (
                    <span
                      key={tag}
                      className="inline-flex items-center rounded-md border border-slate-200 bg-white px-2 py-1 text-xs font-mono text-slate-600"
                    >
                      {tag}
                    </span>
                  ))}
                </div>
              </motion.article>
            );
          })}
        </div>
      </div>
    </section>
  );
}
