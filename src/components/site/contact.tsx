"use client";

import * as React from "react";
import { motion } from "framer-motion";
import Link from "next/link";
import {
  ArrowRight,
  Mail,
  Facebook,
  MapPin,
  Clock,
  CheckCircle2,
  Loader2,
} from "lucide-react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { useToast } from "@/hooks/use-toast";
import { SITE } from "@/lib/site-data";

type FormState = {
  name: string;
  email: string;
  company: string;
  budget: string;
  message: string;
};

const BUDGETS = [
  "Under $5k",
  "$5k — $15k",
  "$15k — $50k",
  "$50k+",
  "Not sure yet",
];

export function Contact() {
  const { toast } = useToast();
  const [submitting, setSubmitting] = React.useState(false);
  const [submitted, setSubmitted] = React.useState(false);
  const [form, setForm] = React.useState<FormState>({
    name: "",
    email: "",
    company: "",
    budget: "",
    message: "",
  });

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>
  ) => {
    setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (submitting) return;

    setSubmitting(true);
    try {
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      if (!res.ok) throw new Error("Request failed");
      setSubmitted(true);
      toast({
        title: "Thanks — message received.",
        description: "We will get back to you within one business day.",
      });
      setForm({ name: "", email: "", company: "", budget: "", message: "" });
    } catch {
      toast({
        title: "Something went wrong",
        description: `Please email us directly at ${SITE.email}`,
        variant: "destructive",
      });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section
      id="contact"
      className="relative bg-hero-radial py-20 lg:py-28 overflow-hidden"
    >
      <div className="pointer-events-none absolute inset-0 bg-grid opacity-40" />
      <div className="pointer-events-none absolute -top-32 left-1/2 -translate-x-1/2 h-72 w-[40rem] rounded-full bg-cyan-500/15 blur-[120px]" />

      <div className="relative container mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid lg:grid-cols-12 gap-12 lg:gap-16 items-start">
          {/* Left: copy */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-60px" }}
            transition={{ duration: 0.5 }}
            className="lg:col-span-5"
          >
            <div className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/5 px-3 py-1 text-xs font-medium uppercase tracking-[0.18em] text-white/70">
              <span className="h-1.5 w-1.5 rounded-full bg-brand-gradient" />
              Let's build
            </div>
            <h2 className="mt-5 font-display text-3xl sm:text-4xl lg:text-5xl font-bold tracking-tight text-white text-balance leading-[1.1]">
              Tell us what you are building.{" "}
              <span className="text-brand-gradient">We'll take it from there.</span>
            </h2>
            <p className="mt-5 text-base lg:text-lg text-white/70 leading-relaxed">
              Whether you have a fully spec'd PRD or just a back-of-napkin
              idea, we'll help you turn it into a clear plan and a real product.
              Expect a thoughtful reply within one business day.
            </p>

            {/* Clickable contact icons — email + Facebook */}
            <div className="mt-8 grid grid-cols-2 gap-3 max-w-sm">
              <a
                href={`mailto:${SITE.email}`}
                className="group flex flex-col items-center justify-center gap-2.5 rounded-xl bg-white/5 ring-1 ring-white/10 hover:bg-cyan-500/10 hover:ring-cyan-400/30 px-4 py-5 transition-all"
                aria-label={`Email ${SITE.name}`}
              >
                <span className="inline-flex h-12 w-12 items-center justify-center rounded-full bg-white/5 ring-1 ring-white/10 group-hover:bg-cyan-500/10 group-hover:ring-cyan-400/30 transition-all">
                  <Mail className="h-6 w-6 text-brand-teal transition-transform group-hover:scale-110" />
                </span>
                <span className="text-[11px] font-semibold uppercase tracking-[0.18em] text-white/70 group-hover:text-white transition-colors">
                  Email us
                </span>
              </a>
              <a
                href={SITE.facebook}
                target="_blank"
                rel="noopener noreferrer"
                className="group flex flex-col items-center justify-center gap-2.5 rounded-xl bg-white/5 ring-1 ring-white/10 hover:bg-cyan-500/10 hover:ring-cyan-400/30 px-4 py-5 transition-all"
                aria-label={`Visit ${SITE.name} on Facebook`}
              >
                <span className="inline-flex h-12 w-12 items-center justify-center rounded-full bg-white/5 ring-1 ring-white/10 group-hover:bg-cyan-500/10 group-hover:ring-cyan-400/30 transition-all">
                  <Facebook className="h-6 w-6 text-brand-teal transition-transform group-hover:scale-110" />
                </span>
                <span className="text-[11px] font-semibold uppercase tracking-[0.18em] text-white/70 group-hover:text-white transition-colors">
                  Facebook
                </span>
              </a>
            </div>

            <ul className="mt-6 space-y-4">
              <li className="flex items-start gap-3 text-white/80">
                <span className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-white/5 ring-1 ring-white/10">
                  <MapPin className="h-5 w-5 text-brand-gradient" />
                </span>
                <div>
                  <div className="text-xs uppercase tracking-wider text-white/50">
                    Working from
                  </div>
                  <span className="text-sm font-medium text-white">
                    Dhaka, Bangladesh — remote-first, globally
                  </span>
                </div>
              </li>
              <li className="flex items-start gap-3 text-white/80">
                <span className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-white/5 ring-1 ring-white/10">
                  <Clock className="h-5 w-5 text-brand-gradient" />
                </span>
                <div>
                  <div className="text-xs uppercase tracking-wider text-white/50">
                    Response time
                  </div>
                  <span className="text-sm font-medium text-white">
                    Within one business day
                  </span>
                </div>
              </li>
            </ul>
          </motion.div>

          {/* Right: form card */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-60px" }}
            transition={{ duration: 0.5, delay: 0.1 }}
            className="lg:col-span-7"
          >
            <div className="rounded-2xl border border-white/10 bg-white/[0.03] p-6 lg:p-8 backdrop-blur-xl">
              {submitted ? (
                <div className="flex flex-col items-center justify-center text-center py-12">
                  <span className="inline-flex h-16 w-16 items-center justify-center rounded-full bg-emerald-500/10 ring-1 ring-emerald-500/30 text-emerald-400">
                    <CheckCircle2 className="h-8 w-8" />
                  </span>
                  <h3 className="mt-5 font-display text-2xl font-bold text-white">
                    Message received
                  </h3>
                  <p className="mt-2 text-sm text-white/70 max-w-sm">
                    Thanks for reaching out. A senior team member will get back
                    to you within one business day. In the meantime, feel free
                    to email us directly at{" "}
                    <a
                      href={`mailto:${SITE.email}`}
                      className="text-brand-teal underline underline-offset-2"
                    >
                      {SITE.email}
                    </a>
                    .
                  </p>
                  <Button
                    variant="outline"
                    className="mt-6 bg-white/5 text-white border-white/15 hover:bg-white/10 hover:text-white"
                    onClick={() => setSubmitted(false)}
                  >
                    Send another message
                  </Button>
                </div>
              ) : (
                <form onSubmit={handleSubmit} className="space-y-5">
                  <div className="grid sm:grid-cols-2 gap-5">
                    <div className="space-y-2">
                      <Label htmlFor="name" className="text-white/80 text-sm">
                        Full name <span className="text-brand-teal">*</span>
                      </Label>
                      <Input
                        id="name"
                        name="name"
                        required
                        value={form.name}
                        onChange={handleChange}
                        placeholder="Jane Doe"
                        className="bg-white/5 border-white/10 text-white placeholder:text-white/40 focus-visible:border-brand-purple/60"
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="email" className="text-white/80 text-sm">
                        Email <span className="text-brand-teal">*</span>
                      </Label>
                      <Input
                        id="email"
                        name="email"
                        type="email"
                        required
                        value={form.email}
                        onChange={handleChange}
                        placeholder="jane@company.com"
                        className="bg-white/5 border-white/10 text-white placeholder:text-white/40 focus-visible:border-brand-purple/60"
                      />
                    </div>
                  </div>

                  <div className="grid sm:grid-cols-2 gap-5">
                    <div className="space-y-2">
                      <Label htmlFor="company" className="text-white/80 text-sm">
                        Company
                      </Label>
                      <Input
                        id="company"
                        name="company"
                        value={form.company}
                        onChange={handleChange}
                        placeholder="Acme Inc."
                        className="bg-white/5 border-white/10 text-white placeholder:text-white/40 focus-visible:border-brand-purple/60"
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="budget" className="text-white/80 text-sm">
                        Estimated budget
                      </Label>
                      <select
                        id="budget"
                        name="budget"
                        value={form.budget}
                        onChange={handleChange}
                        className="h-10 w-full rounded-md border border-white/10 bg-[#0a0f1c] px-3 py-2 text-sm text-white ring-offset-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-purple/40"
                      >
                        <option value="">Select…</option>
                        {BUDGETS.map((b) => (
                          <option key={b} value={b}>
                            {b}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="message" className="text-white/80 text-sm">
                      What are you building?{" "}
                      <span className="text-brand-teal">*</span>
                    </Label>
                    <Textarea
                      id="message"
                      name="message"
                      required
                      rows={5}
                      value={form.message}
                      onChange={handleChange}
                      placeholder="A few sentences about the product, where you are today, and what you need help with…"
                      className="bg-white/5 border-white/10 text-white placeholder:text-white/40 focus-visible:border-brand-purple/60 resize-none"
                    />
                  </div>

                  <div className="flex flex-col sm:flex-row items-center justify-between gap-4 pt-2">
                    <p className="text-xs text-white/50">
                      By submitting you agree to be contacted about your inquiry.
                    </p>
                    <Button
                      type="submit"
                      disabled={submitting}
                      className="bg-brand-gradient text-white hover:opacity-90 border-0 w-full sm:w-auto"
                    >
                      {submitting ? (
                        <>
                          <Loader2 className="h-4 w-4 animate-spin" />
                          Sending…
                        </>
                      ) : (
                        <>
                          Send message
                          <ArrowRight className="h-4 w-4" />
                        </>
                      )}
                    </Button>
                  </div>
                </form>
              )}
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
}
