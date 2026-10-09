"use client";

import * as React from "react";
import { motion } from "framer-motion";
import { cn } from "@/lib/utils";

type SectionHeadingProps = {
  eyebrow?: string;
  title: React.ReactNode;
  subtitle?: React.ReactNode;
  align?: "left" | "center";
  className?: string;
  invert?: boolean;
};

export function SectionHeading({
  eyebrow,
  title,
  subtitle,
  align = "center",
  className,
  invert = false,
}: SectionHeadingProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-60px" }}
      transition={{ duration: 0.5 }}
      className={cn(
        "max-w-3xl",
        align === "center" && "mx-auto text-center",
        className
      )}
    >
      {eyebrow && (
        <div
          className={cn(
            "inline-flex items-center gap-2 rounded-full border px-3 py-1 text-xs font-medium uppercase tracking-[0.18em] backdrop-blur",
            invert
              ? "border-white/15 bg-white/5 text-white/70"
              : "border-slate-200 bg-white text-slate-600"
          )}
        >
          <span className="h-1.5 w-1.5 rounded-full bg-brand-gradient" />
          {eyebrow}
        </div>
      )}
      <h2
        className={cn(
          "mt-5 font-display text-3xl sm:text-4xl lg:text-5xl font-bold tracking-tight text-balance leading-[1.1]",
          invert ? "text-white" : "text-slate-900"
        )}
      >
        {title}
      </h2>
      {subtitle && (
        <p
          className={cn(
            "mt-5 text-base lg:text-lg text-pretty leading-relaxed",
            invert ? "text-white/70" : "text-slate-600"
          )}
        >
          {subtitle}
        </p>
      )}
    </motion.div>
  );
}
