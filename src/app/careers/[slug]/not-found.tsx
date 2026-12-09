import Link from "next/link";
import { ArrowLeft, Compass } from "lucide-react";

import { Header } from "@/components/site/header";
import { Footer } from "@/components/site/footer";

export default function CareerRoleNotFound() {
  return (
    <div className="min-h-screen flex flex-col bg-[#050810] text-slate-100">
      <Header />
      <main className="flex-1 flex items-center justify-center px-4 py-28">
        <div className="max-w-lg rounded-2xl border border-white/10 bg-[#0b0f19] p-8 text-center">
          <Compass className="mx-auto h-12 w-12 text-sky-400" />
          <h1 className="mt-4 text-2xl font-extrabold text-white">
            Career Position Not Found
          </h1>
          <p className="mt-2 text-sm text-slate-400">
            The position URL you requested does not match an active or published
            career role at UDVRANTO Studio.
          </p>
          <div className="mt-6">
            <Link
              href="/careers"
              className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-[#00a3ff] to-[#0047ff] px-6 py-3 text-sm font-semibold text-white shadow-lg transition hover:opacity-95"
            >
              <ArrowLeft className="h-4 w-4" />
              <span>Return to Careers Portal</span>
            </Link>
          </div>
        </div>
      </main>
      <Footer />
    </div>
  );
}
