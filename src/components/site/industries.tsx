"use client";

import * as React from "react";
import { motion } from "framer-motion";
import { ArrowRight } from "lucide-react";
import Link from "next/link";

import { INDUSTRIES } from "@/lib/site-data";
import { SectionHeading } from "@/components/site/section-heading";

export function Industries() {
  return (
    <section
      id="industries"
      className="relative bg-white py-20 lg:py-28 border-t border-slate-100"
    >
      <div className="container mx-auto px-4 sm:px-6 lg:px-8">
        <SectionHeading
          eyebrow="Industries"
          title={
            <>
              Domain expertise that{" "}
              <span className="text-brand-gradient">moves the needle</span>
            </>
          }
          subtitle="We speak the language of your industry — its regulations, its customers, its economics — so we can design and ship software that actually fits the problem."
        />

        <div className="mt-14 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5 lg:gap-6">
          {INDUSTRIES.map((industry, i) => {
            const Icon = industry.icon;
            return (
              <motion.div
                key={industry.id}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: "-60px" }}
                transition={{ duration: 0.5, delay: i * 0.06 }}
                className="group relative overflow-hidden rounded-2xl border border-slate-200 bg-gradient-to-br from-white to-slate-50 p-6 lg:p-7 transition-all hover:border-slate-300 hover:shadow-lg hover:shadow-slate-200/50"
              >
                <div className="pointer-events-none absolute -top-12 -right-12 h-32 w-32 rounded-full bg-brand-gradient opacity-0 group-hover:opacity-10 blur-2xl transition-opacity" />
                <div className="relative inline-flex h-12 w-12 items-center justify-center rounded-xl bg-slate-900 text-white">
                  <Icon className="h-6 w-6" />
                </div>
                <h3 className="mt-5 font-display text-lg font-bold text-slate-900">
                  {industry.title}
                </h3>
                <p className="mt-2 text-sm text-slate-600 leading-relaxed">
                  {industry.description}
                </p>
              </motion.div>
            );
          })}
        </div>

        <div className="mt-12 text-center">
          <p className="text-sm text-slate-500">
            Don't see your industry?{" "}
            <Link
              href="#contact"
              className="inline-flex items-center gap-1 font-medium text-slate-900 hover:text-brand-purple transition-colors"
            >
              Tell us about it
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </p>
        </div>
      </div>
    </section>
  );
}
