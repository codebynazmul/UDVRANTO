"use client";

import * as React from "react";
import { motion } from "framer-motion";
import { ArrowUpRight } from "lucide-react";

import { SERVICES } from "@/lib/site-data";
import { SectionHeading } from "@/components/site/section-heading";
import { cn } from "@/lib/utils";

export function Services() {
  return (
    <section id="services" className="relative bg-section-soft py-20 lg:py-28">
      <div className="container mx-auto px-4 sm:px-6 lg:px-8">
        <SectionHeading
          eyebrow="What we do"
          title={
            <>
              Full-stack services that cover the{" "}
              <span className="text-brand-gradient">entire product lifecycle</span>
            </>
          }
          subtitle="From the first whiteboard sketch to a load-tested production deploy, our specialists own every layer — interface, infrastructure and the data in between."
        />

        <div className="mt-14 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5 lg:gap-6">
          {SERVICES.map((service, i) => {
            const Icon = service.icon;
            return (
              <motion.article
                key={service.id}
                initial={{ opacity: 0, y: 24 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: "-80px" }}
                transition={{ duration: 0.5, delay: i * 0.06 }}
                className="group relative flex flex-col rounded-2xl bg-white border border-slate-200/80 p-6 lg:p-7 transition-all hover:-translate-y-1 hover:shadow-xl hover:shadow-slate-200/60 hover:border-slate-300"
              >
                <div
                  className="pointer-events-none absolute inset-x-0 top-0 h-1 rounded-t-2xl bg-brand-gradient opacity-0 group-hover:opacity-100 transition-opacity"
                />
                <div className="flex items-start justify-between">
                  <div className="relative inline-flex h-12 w-12 items-center justify-center rounded-xl bg-slate-50 ring-1 ring-slate-200/70 text-slate-700 group-hover:text-brand-purple group-hover:ring-cyan-200/60 transition-colors">
                    <Icon className="h-6 w-6" />
                    <span className="absolute inset-0 rounded-xl bg-brand-gradient opacity-0 group-hover:opacity-10 transition-opacity" />
                  </div>
                  <ArrowUpRight className="h-5 w-5 text-slate-300 group-hover:text-slate-700 group-hover:rotate-0 transition-all" />
                </div>

                <h3 className="mt-5 font-display text-xl font-bold tracking-tight text-slate-900">
                  {service.title}
                </h3>
                <p className="mt-2 text-sm text-slate-600 leading-relaxed">
                  {service.summary}
                </p>

                <div className="mt-5 h-px bg-slate-100" />

                <ul className="mt-5 space-y-2.5">
                  {service.bullets.map((bullet) => (
                    <li
                      key={bullet}
                      className="flex items-start gap-2.5 text-sm text-slate-600"
                    >
                      <span
                        className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full"
                        style={{
                          background:
                            "linear-gradient(135deg, #a855f7, #14b8a6)",
                        }}
                      />
                      <span>{bullet}</span>
                    </li>
                  ))}
                </ul>
              </motion.article>
            );
          })}
        </div>
      </div>
    </section>
  );
}
