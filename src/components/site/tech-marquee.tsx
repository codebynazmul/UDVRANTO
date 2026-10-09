"use client";

import { TECH_STACK } from "@/lib/site-data";

export function TechMarquee() {
  // duplicate for seamless scroll
  const items = [...TECH_STACK, ...TECH_STACK];

  return (
    <section className="relative border-y border-slate-200/70 bg-white py-10">
      <div className="container mx-auto px-4 sm:px-6 lg:px-8 mb-6">
        <p className="text-center text-xs font-medium uppercase tracking-[0.2em] text-slate-500">
          The modern stack we build on
        </p>
      </div>
      <div
        className="relative overflow-hidden"
        style={{
          maskImage:
            "linear-gradient(90deg, transparent, #000 8%, #000 92%, transparent)",
          WebkitMaskImage:
            "linear-gradient(90deg, transparent, #000 8%, #000 92%, transparent)",
        }}
      >
        <ul className="flex w-max gap-12 animate-marquee">
          {items.map((tech, i) => (
            <li
              key={`${tech}-${i}`}
              className="flex items-center gap-2 text-base font-display font-semibold text-slate-500 hover:text-slate-900 transition-colors"
            >
              <span className="h-1.5 w-1.5 rounded-full bg-brand-gradient" />
              {tech}
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
