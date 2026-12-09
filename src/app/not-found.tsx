import Link from "next/link";
import { ArrowLeft, Compass } from "lucide-react";

import { Header } from "@/components/site/header";
import { Footer } from "@/components/site/footer";
import { Button } from "@/components/ui/button";

export default function GlobalNotFound() {
  return (
    <div className="min-h-screen flex flex-col bg-white">
      <Header />
      <main className="flex-1 bg-hero-radial relative overflow-hidden flex items-center">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-grid opacity-50"
        />
        <div className="container relative mx-auto px-4 sm:px-6 lg:px-8 py-36 text-center">
          <div className="mx-auto max-w-lg rounded-2xl border border-white/10 bg-white/[0.04] p-8 sm:p-10 backdrop-blur-xl">
            <span className="mx-auto inline-flex h-14 w-14 items-center justify-center rounded-2xl bg-white/5 ring-1 ring-white/10 text-brand-teal">
              <Compass className="h-7 w-7" aria-hidden="true" />
            </span>
            <p className="mt-5 font-mono text-xs font-medium uppercase tracking-[0.2em] text-brand-teal">
              404 · Page not found
            </p>
            <h1 className="mt-2 font-display text-3xl sm:text-4xl font-bold tracking-tight text-white">
              This page does not exist
            </h1>
            <p className="mt-3 text-sm sm:text-base text-white/70 leading-relaxed">
              The link you followed may be broken or the page may have moved.
            </p>
            <div className="mt-8 flex flex-col sm:flex-row items-center justify-center gap-3">
              <Button
                asChild
                className="bg-brand-gradient text-white hover:opacity-90 border-0 w-full sm:w-auto"
              >
                <Link href="/apps">
                  <ArrowLeft className="h-4 w-4" aria-hidden="true" />
                  Browse apps
                </Link>
              </Button>
              <Button
                asChild
                variant="outline"
                className="bg-white/5 text-white border-white/15 hover:bg-white/10 hover:text-white w-full sm:w-auto"
              >
                <Link href="/">Back to home</Link>
              </Button>
            </div>
          </div>
        </div>
      </main>
      <Footer />
    </div>
  );
}
