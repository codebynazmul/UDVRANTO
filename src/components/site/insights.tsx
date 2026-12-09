"use client";

import * as React from "react";
import { motion } from "framer-motion";
import Link from "next/link";
import { ArrowUpRight, Calendar, Clock } from "lucide-react";

import { INSIGHTS } from "@/lib/site-data";
import { SectionHeading } from "@/components/site/section-heading";
import { Button } from "@/components/ui/button";

function formatDate(iso: string) {
  return new Date(iso).toLocaleDateString("en-US", {
    year: "numeric",
    month: "short",
    day: "numeric",
    timeZone: "UTC",
  });
}

export function Insights() {
  return (
    <section
      id="insights"
      className="relative bg-section-soft py-20 lg:py-28 border-t border-slate-100"
    >
      <div className="container mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col lg:flex-row lg:items-end lg:justify-between gap-6 mb-14">
          <SectionHeading
            align="left"
            eyebrow="Insights"
            title={
              <>
                Field notes from the{" "}
                <span className="text-brand-gradient">engineering floor</span>
              </>
            }
            subtitle="Hard-won lessons from shipping production software — written by the engineers and designers who actually did the shipping."
            className="lg:max-w-2xl"
          />
          <Button
            asChild
            variant="outline"
            className="border-slate-200 text-slate-700 hover:bg-slate-50 self-start lg:self-end"
          >
            <Link href="#contact">
              Read more
              <ArrowUpRight className="h-4 w-4" />
            </Link>
          </Button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-5 lg:gap-6">
          {INSIGHTS.map((insight, i) => (
            <motion.article
              key={insight.id}
              initial={false}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-60px" }}
              transition={{ duration: 0.5, delay: i * 0.08 }}
              className="group relative flex flex-col rounded-2xl border border-slate-200 bg-white p-6 lg:p-7 transition-all hover:shadow-lg hover:shadow-slate-200/50 hover:-translate-y-0.5"
            >
              <div className="flex items-center gap-2 text-xs text-slate-500">
                <span className="inline-flex items-center gap-1 rounded-md bg-brand-gradient-soft px-2 py-0.5 font-medium text-slate-700">
                  {insight.category}
                </span>
              </div>
              <h3 className="mt-4 font-display text-lg lg:text-xl font-bold text-slate-900 leading-snug tracking-tight">
                {insight.title}
              </h3>
              <p className="mt-2 text-sm text-slate-600 leading-relaxed">
                {insight.excerpt}
              </p>

              <div className="mt-auto pt-6 flex items-center justify-between text-xs text-slate-500">
                <span className="inline-flex items-center gap-1.5">
                  <Calendar className="h-3.5 w-3.5" />
                  {formatDate(insight.date)}
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <Clock className="h-3.5 w-3.5" />
                  {insight.readTime}
                </span>
              </div>

              <Link
                href="#insights"
                className="absolute inset-0"
                aria-label={`Read: ${insight.title}`}
              />
            </motion.article>
          ))}
        </div>
      </div>
    </section>
  );
}
