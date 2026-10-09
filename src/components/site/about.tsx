"use client";

import * as React from "react";
import { motion } from "framer-motion";
import Link from "next/link";
import { ArrowRight, Quote } from "lucide-react";

import { STATS, TESTIMONIALS, SITE } from "@/lib/site-data";
import { Button } from "@/components/ui/button";

export function About() {
  return (
    <section
      id="about"
      className="relative bg-[#050810] py-20 lg:py-28 overflow-hidden"
    >
      {/* Background flourishes */}
      <div className="pointer-events-none absolute inset-0">
        <div className="absolute top-1/4 -left-32 h-96 w-96 rounded-full bg-cyan-500/15 blur-[120px]" />
        <div className="absolute bottom-1/4 -right-32 h-96 w-96 rounded-full bg-sky-500/15 blur-[120px]" />
      </div>
      <div className="pointer-events-none absolute inset-0 bg-grid opacity-30" />

      <div className="relative container mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid lg:grid-cols-12 gap-12 lg:gap-16 items-start">
          {/* Left: heading + narrative */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-60px" }}
            transition={{ duration: 0.5 }}
            className="lg:col-span-5"
          >
            <div className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/5 px-3 py-1 text-xs font-medium uppercase tracking-[0.18em] text-white/70">
              <span className="h-1.5 w-1.5 rounded-full bg-brand-gradient" />
              Who we are
            </div>
            <h2 className="mt-5 font-display text-3xl sm:text-4xl lg:text-5xl font-bold tracking-tight text-white text-balance leading-[1.1]">
              A studio built to{" "}
              <span className="text-brand-gradient">build the impossible</span>.
            </h2>
            <p className="mt-5 text-base lg:text-lg text-white/70 leading-relaxed">
              {SITE.name} was founded on a simple belief: software should be
              built by people who care how it ages. We are senior engineers,
              designers and product strategists who have shipped to production
              for startups and enterprises alike.
            </p>
            <p className="mt-4 text-base lg:text-lg text-white/70 leading-relaxed">
              We do not chase headcount. We staff small, senior, accountable
              teams that own outcomes — and we stick around to support the
              products we ship.
            </p>

            <div className="mt-8 flex flex-col sm:flex-row gap-3">
              <Button
                asChild
                className="bg-brand-gradient text-white hover:opacity-90 border-0"
              >
                <Link href="#contact">
                  Work with us
                  <ArrowRight className="h-4 w-4" />
                </Link>
              </Button>
              <Button
                asChild
                variant="outline"
                className="bg-white/5 text-white border-white/15 hover:bg-white/10 hover:text-white"
              >
                <Link href="#work">See our work</Link>
              </Button>
            </div>
          </motion.div>

          {/* Right: stats + testimonials */}
          <div className="lg:col-span-7">
            <div className="grid grid-cols-2 lg:grid-cols-2 gap-5">
              {STATS.map((stat, i) => (
                <motion.div
                  key={stat.label}
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, margin: "-60px" }}
                  transition={{ duration: 0.5, delay: i * 0.08 }}
                  className="rounded-2xl border border-white/10 bg-white/5 p-5 lg:p-6 backdrop-blur"
                >
                  <div className="font-display text-4xl lg:text-5xl font-bold text-brand-gradient">
                    {stat.value}
                  </div>
                  <div className="mt-1 text-sm font-semibold text-white">
                    {stat.label}
                  </div>
                  <p className="mt-2 text-xs text-white/60 leading-relaxed">
                    {stat.description}
                  </p>
                </motion.div>
              ))}
            </div>

            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-60px" }}
              transition={{ duration: 0.5, delay: 0.2 }}
              className="mt-6 rounded-2xl border border-white/10 bg-white/5 p-6 lg:p-8 backdrop-blur"
            >
              <div className="flex flex-col gap-6">
                {TESTIMONIALS.map((t) => (
                  <figure key={t.name} className="relative">
                    <Quote className="absolute -top-1 -left-1 h-6 w-6 text-white/15" />
                    <blockquote className="pl-8 text-base lg:text-lg text-white/85 leading-relaxed text-pretty">
                      &ldquo;{t.quote}&rdquo;
                    </blockquote>
                    <figcaption className="mt-3 pl-8 text-sm">
                      <span className="font-semibold text-white">{t.name}</span>
                      <span className="text-white/50">
                        {" "}
                        — {t.title}, {t.company}
                      </span>
                    </figcaption>
                  </figure>
                ))}
              </div>
            </motion.div>
          </div>
        </div>
      </div>
    </section>
  );
}
