"use client";

import * as React from "react";
import Link from "next/link";
import Image from "next/image";
import { usePathname } from "next/navigation";
import { motion } from "framer-motion";
import { Menu, X, ArrowRight } from "lucide-react";

import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetTrigger, SheetClose } from "@/components/ui/sheet";
import { NAV_ITEMS, SITE } from "@/lib/site-data";

export function Header() {
  const pathname = usePathname();
  const isHome = pathname === "/";
  const [scrolled, setScrolled] = React.useState(false);
  const [mobileOpen, setMobileOpen] = React.useState(false);

  const resolveHref = (href: string) =>
    href.startsWith("#") && !isHome ? `/${href}` : href;

  React.useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <header
      className={cn(
        "fixed top-0 inset-x-0 z-50 transition-all duration-300",
        scrolled
          ? "bg-[#050810]/80 backdrop-blur-xl border-b border-white/5"
          : "bg-transparent"
      )}
    >
      <div className="container mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex h-16 lg:h-20 items-center justify-between">
          {/* Logo — full lockup image */}
          <Link
            href="/"
            className="flex items-center group"
            aria-label={`${SITE.name} home`}
          >
            <span className="relative inline-flex h-10 w-10 lg:h-12 lg:w-12 overflow-hidden rounded-lg ring-1 ring-white/10">
              <Image
                src={SITE.logoSquareUrl}
                alt={`${SITE.name} — ${SITE.tagline}`}
                fill
                sizes="(min-width: 1024px) 48px, 40px"
                className="object-cover"
                priority
              />
            </span>
            <span className="ml-2.5 font-display text-lg lg:text-xl font-bold tracking-tight text-white">
              {SITE.name}
            </span>
          </Link>

          {/* Desktop nav */}
          <nav className="hidden lg:flex items-center gap-1" aria-label="Main navigation">
            {NAV_ITEMS.map((item) => {
              const isActive =
                (item.href === "/" && pathname === "/") ||
                (item.href === "/apps" && pathname?.startsWith("/apps")) ||
                (item.href === "/careers" && pathname?.startsWith("/careers"));
              return (
                <Link
                  key={item.href}
                  href={resolveHref(item.href)}
                  aria-current={isActive ? "page" : undefined}
                  className={cn(
                    "relative px-4 py-2 text-sm font-medium transition-colors rounded-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-teal",
                    isActive
                      ? "text-white"
                      : "text-white/70 hover:text-white"
                  )}
                >
                  {item.label}
                </Link>
              );
            })}
          </nav>

          {/* Desktop CTA */}
          <div className="hidden lg:flex items-center gap-3">
            <Link
              href={SITE.facebook}
              target="_blank"
              rel="noopener noreferrer"
              className="text-sm font-medium text-white/60 hover:text-white transition-colors"
            >
              Facebook
            </Link>
            <Button asChild size="sm" className="bg-brand-gradient text-white hover:opacity-90 border-0">
              <Link href={resolveHref("#contact")}>
                Start a project
                <ArrowRight className="h-4 w-4" />
              </Link>
            </Button>
          </div>

          {/* Mobile menu trigger */}
          <div className="lg:hidden">
            <Sheet open={mobileOpen} onOpenChange={setMobileOpen}>
              <SheetTrigger asChild>
                <Button
                  variant="ghost"
                  size="icon"
                  className="text-white hover:bg-white/10"
                  aria-label="Open navigation menu"
                >
                  <Menu className="h-6 w-6" />
                </Button>
              </SheetTrigger>
              <SheetContent
                side="right"
                className="w-full max-w-sm bg-[#050810] border-white/10 p-0"
              >
                <div className="flex h-full flex-col">
                  <div className="flex items-center justify-between h-16 px-4 border-b border-white/5">
                    <Link href="/" className="flex items-center gap-2.5">
                      <span className="relative inline-flex h-9 w-9 overflow-hidden rounded-lg ring-1 ring-white/10">
                        <Image
                          src={SITE.logoSquareUrl}
                          alt={`${SITE.name}`}
                          fill
                          sizes="36px"
                          className="object-cover"
                        />
                      </span>
                      <span className="font-display text-base font-bold text-white">
                        {SITE.name}
                      </span>
                    </Link>
                    <SheetClose asChild>
                      <Button variant="ghost" size="icon" className="text-white hover:bg-white/10">
                        <X className="h-5 w-5" />
                      </Button>
                    </SheetClose>
                  </div>

                  <nav className="flex flex-col gap-1 p-4" aria-label="Mobile navigation">
                    {NAV_ITEMS.map((item, i) => {
                      const isActive =
                        (item.href === "/" && pathname === "/") ||
                        (item.href === "/apps" && pathname?.startsWith("/apps")) ||
                        (item.href === "/careers" &&
                          pathname?.startsWith("/careers"));
                      return (
                        <motion.div
                          key={item.href}
                          initial={{ opacity: 0, x: 12 }}
                          animate={{ opacity: 1, x: 0 }}
                          transition={{ delay: 0.05 * i + 0.1 }}
                        >
                          <SheetClose asChild>
                            <Link
                              href={resolveHref(item.href)}
                              aria-current={isActive ? "page" : undefined}
                              className={cn(
                                "block px-3 py-3 text-base font-medium rounded-lg transition-colors",
                                isActive
                                  ? "text-white bg-white/10"
                                  : "text-white/80 hover:text-white hover:bg-white/5"
                              )}
                            >
                              {item.label}
                            </Link>
                          </SheetClose>
                        </motion.div>
                      );
                    })}
                  </nav>

                  <div className="mt-auto p-4 space-y-3 border-t border-white/5">
                    <Button asChild className="w-full bg-brand-gradient text-white hover:opacity-90">
                      <SheetClose asChild>
                        <Link href={resolveHref("#contact")}>
                          Start a project
                          <ArrowRight className="h-4 w-4" />
                        </Link>
                      </SheetClose>
                    </Button>
                    <p className="text-xs text-white/50 text-center">
                      Or email us at{" "}
                      <a
                        href={`mailto:${SITE.email}`}
                        className="text-white/80 underline underline-offset-2"
                      >
                        {SITE.email}
                      </a>
                    </p>
                  </div>
                </div>
              </SheetContent>
            </Sheet>
          </div>
        </div>
      </div>
    </header>
  );
}
