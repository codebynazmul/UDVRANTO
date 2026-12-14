"use client";

import React, { useState } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  ArrowRight,
  Briefcase,
  CheckCircle2,
  Clock,
  Code2,
  Compass,
  Layers,
  ShieldCheck,
  Sparkles,
  Wrench,
} from "lucide-react";

import type {
  StoredDepartment,
  StoredJobPosition,
} from "@/lib/recruitment-store";
import { JobApplicationModal } from "@/components/careers/JobApplicationModal";

interface CareerRoleDetailClientProps {
  job: StoredJobPosition;
  departments: StoredDepartment[];
  relatedRoles: StoredJobPosition[];
}

export function CareerRoleDetailClient({
  job,
  departments,
  relatedRoles,
}: CareerRoleDetailClientProps) {
  const [modalOpen, setModalOpen] = useState(false);

  const isHiring =
    job.recruitmentStatus === "ACTIVELY_HIRING" && job.approvedVacancies > 0;
  const isClosed = job.recruitmentStatus === "CLOSED";

  return (
    <div className="min-h-screen bg-[#050810] text-slate-100">
      {/* Hero Banner */}
      <section className="relative overflow-hidden border-b border-white/10 pt-28 pb-16 md:pt-36 md:pb-20">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_15%_20%,rgba(0,163,255,0.15),transparent_50%),radial-gradient(circle_at_85%_30%,rgba(0,71,255,0.16),transparent_55%)]"
        />

        <div className="relative mx-auto max-w-5xl px-4 sm:px-6 lg:px-8">
          <Link
            href="/careers#open-positions"
            className="inline-flex items-center gap-2 text-xs font-semibold text-sky-400 transition hover:text-sky-300"
          >
            <ArrowLeft className="h-4 w-4" />
            <span>Back to All Career Positions</span>
          </Link>

          <div className="mt-6 flex flex-wrap items-center gap-2.5">
            <span className="rounded-lg border border-white/10 bg-white/[0.04] px-3 py-1 text-xs font-semibold text-slate-300">
              Department {job.departmentCode} · {job.departmentName}
            </span>

            {isHiring ? (
              <span className="rounded-lg border border-emerald-500/35 bg-emerald-500/10 px-3 py-1 text-xs font-semibold text-emerald-300 tabular-nums">
                Actively Hiring · {job.approvedVacancies} Approved{" "}
                {job.approvedVacancies === 1 ? "Vacancy" : "Vacancies"}
              </span>
            ) : isClosed ? (
              <span className="rounded-lg border border-white/15 bg-white/5 px-3 py-1 text-xs font-semibold text-slate-400">
                Closed
              </span>
            ) : (
              <span className="rounded-lg border border-sky-500/30 bg-sky-500/10 px-3 py-1 text-xs font-semibold text-sky-300">
                Talent Pool · Open for Future Vacancies
              </span>
            )}
          </div>

          <h1 className="mt-5 text-3xl font-extrabold tracking-tight text-white sm:text-5xl leading-tight">
            {job.title}
          </h1>

          <p className="mt-4 max-w-3xl text-base leading-relaxed text-slate-300 sm:text-lg">
            {job.shortDescription}
          </p>

          {/* Optional HR-configured metadata badges */}
          {(job.employmentType ||
            job.experienceLevel ||
            job.workArrangement ||
            job.applicationDeadline) && (
            <div className="mt-6 flex flex-wrap gap-3 text-xs text-slate-300">
              {job.employmentType && (
                <div className="inline-flex items-center gap-1.5 rounded-xl border border-white/10 bg-[#0b0f19] px-3.5 py-2">
                  <Briefcase className="h-3.5 w-3.5 text-sky-400" />
                  <span>Employment: {job.employmentType}</span>
                </div>
              )}
              {job.experienceLevel && (
                <div className="inline-flex items-center gap-1.5 rounded-xl border border-white/10 bg-[#0b0f19] px-3.5 py-2">
                  <Layers className="h-3.5 w-3.5 text-sky-400" />
                  <span>Experience: {job.experienceLevel}</span>
                </div>
              )}
              {job.workArrangement && (
                <div className="inline-flex items-center gap-1.5 rounded-xl border border-white/10 bg-[#0b0f19] px-3.5 py-2">
                  <Compass className="h-3.5 w-3.5 text-sky-400" />
                  <span>Work Model: {job.workArrangement}</span>
                </div>
              )}
              {job.applicationDeadline && (
                <div className="inline-flex items-center gap-1.5 rounded-xl border border-amber-500/30 bg-amber-500/10 px-3.5 py-2 text-amber-200 tabular-nums">
                  <Clock className="h-3.5 w-3.5 text-amber-400" />
                  <span>Deadline: {job.applicationDeadline} (Dhaka time)</span>
                </div>
              )}
            </div>
          )}

          <div className="mt-8 flex flex-wrap items-center gap-4">
            {isClosed ? (
              <button
                type="button"
                disabled
                className="cursor-not-allowed rounded-xl border border-white/10 bg-white/5 px-7 py-3.5 text-sm font-semibold text-slate-500"
              >
                Applications Closed
              </button>
            ) : (
              <button
                type="button"
                onClick={() => setModalOpen(true)}
                className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-[#00a3ff] to-[#0047ff] px-7 py-3.5 text-sm font-semibold text-white shadow-lg shadow-sky-500/20 transition hover:opacity-95 whitespace-nowrap shrink-0"
              >
                <span>
                  {isHiring
                    ? `Apply for ${job.title}`
                    : `Apply for Talent Pool — ${job.title}`}
                </span>
                <ArrowRight className="h-4 w-4" />
              </button>
            )}
          </div>
        </div>
      </section>

      {/* Main Role Details Grid */}
      <section className="py-16">
        <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8">
          <div className="grid gap-10 lg:grid-cols-12">
            {/* Left Column: Detailed Role Sections */}
            <div className="space-y-8 lg:col-span-8">
              {/* Role Overview */}
              <div className="rounded-2xl border border-white/10 bg-[#0b0f19]/90 p-6 sm:p-8">
                <h2 className="text-lg font-bold text-white sm:text-xl">
                  Role Overview
                </h2>
                <p className="mt-3 text-sm leading-relaxed text-slate-300 sm:text-base">
                  {job.overview}
                </p>
              </div>

              {/* Key Responsibilities */}
              <div className="rounded-2xl border border-white/10 bg-[#0b0f19]/90 p-6 sm:p-8">
                <h2 className="text-lg font-bold text-white sm:text-xl">
                  Key Responsibilities
                </h2>
                <ul className="mt-4 space-y-3">
                  {job.responsibilities.map((item) => (
                    <li
                      key={item}
                      className="flex items-start gap-3 text-sm leading-relaxed text-slate-300"
                    >
                      <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-sky-400" />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>

              {/* Required Technical Skills */}
              <div className="rounded-2xl border border-white/10 bg-[#0b0f19]/90 p-6 sm:p-8">
                <h2 className="text-lg font-bold text-white sm:text-xl">
                  Required Technical Skills
                </h2>
                <ul className="mt-4 space-y-3">
                  {job.technicalSkills.map((item) => (
                    <li
                      key={item}
                      className="flex items-start gap-3 text-sm leading-relaxed text-slate-300"
                    >
                      <Code2 className="mt-0.5 h-4 w-4 shrink-0 text-sky-400" />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>

              {/* Preferred Qualifications */}
              <div className="rounded-2xl border border-white/10 bg-[#0b0f19]/90 p-6 sm:p-8">
                <h2 className="text-lg font-bold text-white sm:text-xl">
                  Preferred Qualifications
                </h2>
                <ul className="mt-4 space-y-3">
                  {job.preferredQualifications.map((item) => (
                    <li
                      key={item}
                      className="flex items-start gap-3 text-sm leading-relaxed text-slate-300"
                    >
                      <Sparkles className="mt-0.5 h-4 w-4 shrink-0 text-sky-400" />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>

              {/* Experience & Portfolio Requirements + Expected Contribution */}
              <div className="rounded-2xl border border-white/10 bg-[#0b0f19]/90 p-6 sm:p-8 space-y-6">
                <div>
                  <h2 className="text-lg font-bold text-white sm:text-xl">
                    Experience &amp; Portfolio Requirements
                  </h2>
                  <p className="mt-2 text-sm leading-relaxed text-slate-300">
                    {job.experienceRequirements}
                  </p>
                </div>

                <div className="border-t border-white/10 pt-6">
                  <h2 className="text-lg font-bold text-white sm:text-xl">
                    Expected Contribution to UDVRANTO Studio
                  </h2>
                  <p className="mt-2 text-sm leading-relaxed text-slate-300">
                    {job.expectedContribution}
                  </p>
                </div>
              </div>
            </div>

            {/* Right Sidebar: Tools, Status & Apply Card */}
            <aside className="space-y-6 lg:col-span-4">
              {/* Tools & Technologies */}
              <div className="rounded-2xl border border-white/10 bg-[#0b0f19]/90 p-6">
                <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-widest text-sky-400">
                  <Wrench className="h-4 w-4" />
                  <span>Tools &amp; Technologies</span>
                </div>
                <div className="mt-4 flex flex-wrap gap-2">
                  {job.toolsAndTech.map((tool) => (
                    <span
                      key={tool}
                      className="rounded-lg border border-white/10 bg-[#050810] px-3 py-1.5 text-xs font-medium text-slate-200"
                    >
                      {tool}
                    </span>
                  ))}
                </div>

                <div className="mt-6 border-t border-white/10 pt-4">
                  <div className="text-xs font-bold uppercase tracking-widest text-slate-400">
                    Core Skill Tags
                  </div>
                  <div className="mt-3 flex flex-wrap gap-1.5">
                    {job.skillTags.map((tag) => (
                      <span
                        key={tag}
                        className="rounded-md border border-sky-500/25 bg-sky-500/10 px-2.5 py-1 text-[11px] font-medium text-sky-300"
                      >
                        {tag}
                      </span>
                    ))}
                  </div>
                </div>
              </div>

              {/* Apply Card */}
              <div className="rounded-2xl border border-sky-500/30 bg-gradient-to-b from-[#0b1326] to-[#0b0f19] p-6">
                <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-widest text-sky-400">
                  <ShieldCheck className="h-4 w-4" />
                  <span>
                    {isHiring ? "Active Vacancy" : "Talent Pool Registration"}
                  </span>
                </div>
                <h3 className="mt-3 text-lg font-bold text-white">
                  Interested in {job.title}?
                </h3>
                <p className="mt-2 text-xs leading-relaxed text-slate-300">
                  {isHiring
                    ? `This position currently has ${job.approvedVacancies} approved ${
                        job.approvedVacancies === 1 ? "vacancy" : "vacancies"
                      }. Submit your application, portfolio links, and PDF/DOCX resume for immediate HR Screening.`
                    : "This role is currently accepting submissions into the UDVRANTO Talent Pool. When a recruitment phase activates this vacancy, your profile will be prioritized for review."}
                </p>

                {!isClosed && (
                  <button
                    type="button"
                    onClick={() => setModalOpen(true)}
                    className="mt-5 w-full rounded-xl bg-gradient-to-r from-[#00a3ff] to-[#0047ff] px-5 py-3 text-sm font-semibold text-white shadow-lg transition hover:opacity-95"
                  >
                    {isHiring ? "Apply Now" : "Apply for Talent Pool"}
                  </button>
                )}
              </div>

              {/* Related Roles in Department */}
              {relatedRoles.length > 0 && (
                <div className="rounded-2xl border border-white/10 bg-[#0b0f19]/90 p-6">
                  <h3 className="text-xs font-bold uppercase tracking-widest text-slate-400">
                    More in {job.departmentName}
                  </h3>
                  <div className="mt-4 space-y-2.5">
                    {relatedRoles.map((rel) => (
                      <Link
                        key={rel.slug}
                        href={`/careers/${rel.slug}`}
                        className="block rounded-xl border border-white/5 bg-[#050810] p-3 transition hover:border-sky-500/40"
                      >
                        <div className="text-xs font-semibold text-white">
                          {rel.title}
                        </div>
                        <div className="mt-1 text-[11px] text-sky-400">
                          {rel.recruitmentStatus === "ACTIVELY_HIRING" &&
                          rel.approvedVacancies > 0
                            ? `Actively Hiring (${rel.approvedVacancies})`
                            : "Talent Pool"}
                        </div>
                      </Link>
                    ))}
                  </div>
                </div>
              )}
            </aside>
          </div>
        </div>
      </section>

      <JobApplicationModal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        job={job}
        departments={departments}
      />
    </div>
  );
}
