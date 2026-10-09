"use client";

import * as React from "react";
import { motion } from "framer-motion";

import { PROCESS_STEPS } from "@/lib/site-data";
import { SectionHeading } from "@/components/site/section-heading";

export function Process() {
  return (
    <section
      id="process"
      className="relative bg-section-soft py-20 lg:py-28 border-t border-slate-100"
    >
      <div className="container mx-auto px-4 sm:px-6 lg:px-8">
        <SectionHeading
          eyebrow="How we work"
          title={
            <>
              A process that compounds value —{" "}
              <span className="text-brand-gradient">from idea to evolution</span>
            </>
          }
          subtitle="We do not disappear behind a Jira board. Every two weeks you see a real, demoable increment — and the strategy that decides what to build next."
        />

        <div className="mt-14 lg:mt-20 max-w-4xl mx-auto">
          <ol className="space-y-6 lg:space-y-8">
            {PROCESS_STEPS.map((step, i) => {
              const Icon = step.icon;
              const isLast = i === PROCESS_STEPS.length - 1;
              return (
                <motion.li
                  key={step.id}
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, margin: "-40px" }}
                  transition={{ duration: 0.5, delay: i * 0.05 }}
                  className="grid grid-cols-[2.75rem_1fr] sm:grid-cols-[3.5rem_1fr] gap-4 sm:gap-6 items-stretch"
                >
                  {/* Left: dot + connecting line */}
                  <div className="relative flex flex-col items-center">
                    {/* Dot */}
                    <span className="relative z-10 inline-flex h-9 w-9 sm:h-11 sm:w-11 items-center justify-center rounded-full bg-white ring-4 ring-white shadow-sm shrink-0">
                      <span className="h-3 w-3 sm:h-4 sm:w-4 rounded-full bg-brand-gradient" />
                    </span>
                    {/* Connecting line */}
                    {!isLast && (
                      <span
                        aria-hidden
                        className="mt-1 flex-1 w-px bg-gradient-to-b from-slate-200 to-slate-200"
                      />
                    )}
                  </div>

                  {/* Right: card */}
                  <div className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-6 lg:p-7 transition-all hover:shadow-lg hover:shadow-slate-200/50 hover:border-slate-300">
                    <div className="flex items-start gap-4">
                      <span className="inline-flex h-10 w-10 sm:h-11 sm:w-11 shrink-0 items-center justify-center rounded-xl bg-slate-900 text-white">
                        <Icon className="h-5 w-5" />
                      </span>
                      <div className="min-w-0 flex-1">
                        <div className="flex flex-wrap items-baseline gap-x-2 gap-y-1">
                          <span className="font-mono text-xs font-medium text-slate-400">
                            STEP {step.step}
                          </span>
                          <span className="text-slate-300">/</span>
                          <h3 className="font-display text-lg lg:text-xl font-bold text-slate-900">
                            {step.title}
                          </h3>
                        </div>
                        <p className="mt-2 text-sm lg:text-base text-slate-600 leading-relaxed">
                          {step.description}
                        </p>
                      </div>
                    </div>
                  </div>
                </motion.li>
              );
            })}
          </ol>
        </div>
      </div>
    </section>
  );
}
