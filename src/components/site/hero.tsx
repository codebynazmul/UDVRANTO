"use client";

import * as React from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import { ArrowRight, Sparkles, Terminal } from "lucide-react";

import { Button } from "@/components/ui/button";
import { SITE } from "@/lib/site-data";

export function Hero() {
  return (
    <section className="relative min-h-screen bg-hero-radial overflow-hidden">
      {/* Aurora orbs */}
      <div className="pointer-events-none absolute inset-0 overflow-hidden">
        <div className="absolute -top-32 -left-20 h-[28rem] w-[28rem] rounded-full bg-cyan-500/20 blur-[120px] animate-aurora" />
        <div
          className="absolute top-40 -right-20 h-[32rem] w-[32rem] rounded-full bg-blue-600/20 blur-[120px] animate-aurora"
          style={{ animationDelay: "2s" }}
        />
        <div
          className="absolute bottom-0 left-1/3 h-[24rem] w-[24rem] rounded-full bg-sky-400/15 blur-[110px] animate-aurora"
          style={{ animationDelay: "4s" }}
        />
      </div>

      {/* Grid overlay */}
      <div className="pointer-events-none absolute inset-0 bg-grid opacity-50" />

      <div className="container relative mx-auto px-4 sm:px-6 lg:px-8 pt-32 lg:pt-40 pb-16 lg:pb-24">
        <div className="grid lg:grid-cols-12 gap-12 lg:gap-8 items-center">
          {/* Left: copy */}
          <div className="lg:col-span-7">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6 }}
              className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/5 px-4 py-1.5 text-xs font-medium text-white/80 backdrop-blur"
            >
              <Sparkles className="h-3.5 w-3.5 text-brand-gradient" />
              <span>Full-stack product studio · Crazy enough to ship</span>
            </motion.div>

            <motion.h1
              initial={{ opacity: 0, y: 24 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.7, delay: 0.05 }}
              className="mt-6 font-display text-4xl sm:text-5xl lg:text-6xl xl:text-7xl font-bold tracking-tight text-white text-balance leading-[1.05]"
            >
              <span className="text-brand-gradient">Crazy enough</span> to build
              the impossible.
            </motion.h1>

            <motion.p
              initial={{ opacity: 0, y: 24 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.7, delay: 0.12 }}
              className="mt-6 max-w-xl text-lg lg:text-xl text-white/70 text-pretty leading-relaxed"
            >
              {SITE.name} is a full-stack product studio building{" "}
              <span className="text-white">web</span>,{" "}
              <span className="text-white">mobile</span>,{" "}
              <span className="text-white">AI</span> and{" "}
              <span className="text-white">cloud</span> applications for
              ambitious teams who refuse to settle for the possible.
            </motion.p>

            <motion.div
              initial={{ opacity: 0, y: 24 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.7, delay: 0.18 }}
              className="mt-9 flex flex-col sm:flex-row gap-3"
            >
              <Button
                asChild
                size="lg"
                className="bg-brand-gradient text-white hover:opacity-90 border-0 h-12 px-6 text-base"
              >
                <Link href="#contact">
                  Start a project
                  <ArrowRight className="h-4 w-4" />
                </Link>
              </Button>
              <Button
                asChild
                size="lg"
                variant="outline"
                className="bg-white/5 text-white border-white/15 hover:bg-white/10 hover:text-white h-12 px-6 text-base backdrop-blur"
              >
                <Link href="#work">
                  Explore our work
                </Link>
              </Button>
            </motion.div>

            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 0.8, delay: 0.3 }}
              className="mt-10 flex flex-wrap items-center gap-x-8 gap-y-3 text-sm text-white/60"
            >
              <div className="flex items-center gap-2">
                <span className="h-1.5 w-1.5 rounded-full bg-emerald-400 animate-pulse" />
                <span>Available for new projects</span>
              </div>
              <div className="hidden sm:block h-3 w-px bg-white/15" />
              <span>Trusted by founders in 18+ countries</span>
            </motion.div>
          </div>

          {/* Right: code/terminal visual */}
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.2 }}
            className="lg:col-span-5 relative"
          >
            <div className="relative mx-auto max-w-md">
              {/* Floating accent chip */}
              <div
                className="absolute -bottom-4 -right-6 z-20 animate-float-slow"
              >
                <div className="glass-card rounded-xl px-3 py-2 text-xs text-white/90 flex items-center gap-2">
                  <Sparkles className="h-3.5 w-3.5 text-brand-gradient" />
                  Lighthouse 98 / 100
                </div>
              </div>

              {/* Terminal card */}
              <div className="relative rounded-2xl border border-white/10 bg-[#0a0f1c]/80 backdrop-blur-xl shadow-2xl overflow-hidden">
                <div className="flex items-center justify-between border-b border-white/5 px-4 py-3">
                  <div className="flex items-center gap-2">
                    <span className="h-3 w-3 rounded-full bg-red-500/80" />
                    <span className="h-3 w-3 rounded-full bg-yellow-500/80" />
                    <span className="h-3 w-3 rounded-full bg-emerald-500/80" />
                  </div>
                  <div className="flex items-center gap-2 text-[11px] text-white/50 font-mono">
                    <Terminal className="h-3.5 w-3.5" />
                    udvranto — build
                  </div>
                </div>
                <div className="p-5 font-mono text-[12.5px] leading-relaxed text-white/80">
                  <p>
                    <span className="text-white/40">$</span>{" "}
                    <span className="text-cyan-300">bun</span> run dev
                  </p>
                  <p className="mt-2 text-white/50">
                    ▲ Next.js 16.0.0 (turbopack)
                  </p>
                  <p className="text-white/50">- Local: http://localhost:3000</p>
                  <p className="text-white/50">- Edge: ready</p>
                  <p className="mt-3">
                    <span className="text-emerald-300">✓</span> Compiled in{" "}
                    <span className="text-white">842ms</span>
                  </p>
                  <p className="mt-3 text-white/60">
                    <span className="text-cyan-300">const</span> build ={" "}
                    <span className="text-blue-300">async</span> () =&gt; {"{"}
                  </p>
                  <p className="pl-4 text-white/60">
                    await <span className="text-sky-300">design</span>();
                  </p>
                  <p className="pl-4 text-white/60">
                    await <span className="text-sky-300">engineer</span>();
                  </p>
                  <p className="pl-4 text-white/60">
                    await <span className="text-sky-300">ship</span>();
                  </p>
                  <p className="text-white/60">{"}"}</p>
                  <p className="mt-3 text-emerald-300">→ ready to launch.</p>
                  <p>
                    <span className="text-white/40">$</span>{" "}
                    <span className="inline-block h-3.5 w-1.5 bg-white/80 animate-pulse align-middle ml-1" />
                  </p>
                </div>
              </div>
            </div>
          </motion.div>
        </div>
      </div>

      {/* Bottom fade */}
      <div className="pointer-events-none absolute bottom-0 inset-x-0 h-24 bg-gradient-to-b from-transparent to-white" />
    </section>
  );
}
