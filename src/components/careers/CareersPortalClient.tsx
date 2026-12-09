"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  BrainCircuit,
  Briefcase,
  ChevronDown,
  ChevronUp,
  Code2,
  Compass,
  Filter,
  Gamepad2,
  Globe,
  Layers,
  Megaphone,
  Palette,
  Rocket,
  Search,
  ShieldCheck,
  Sparkles,
  Users,
  X,
} from "lucide-react";

import {
  CAREERS_FAQS,
  ENGINEERING_LIFECYCLE_STEPS,
  HIRING_PROCESS_STEPS,
  WHY_JOIN_CARDS,
  type RecruitmentStatus,
} from "@/data/careers-seed";
import type {
  StoredDepartment,
  StoredJobPosition,
} from "@/lib/recruitment-store";
import { JobApplicationModal } from "@/components/careers/JobApplicationModal";

interface CareersPortalClientProps {
  initialDepartments: StoredDepartment[];
  initialPositions: StoredJobPosition[];
  initialStats: {
    departmentsCount: number;
    careerOpportunitiesCount: number;
    technologyPlatformsCount: number;
    activeVacanciesCount: number;
    activelyHiringRolesCount: number;
    talentPoolRolesCount: number;
  };
}

function getDepartmentIcon(iconName: string) {
  switch (iconName) {
    case "Compass":
      return Compass;
    case "Code2":
      return Code2;
    case "BrainCircuit":
      return BrainCircuit;
    case "Gamepad2":
      return Gamepad2;
    case "ShieldCheck":
      return ShieldCheck;
    case "Palette":
      return Palette;
    case "Megaphone":
      return Megaphone;
    default:
      return Layers;
  }
}

export function CareersPortalClient({
  initialDepartments,
  initialPositions,
  initialStats,
}: CareersPortalClientProps) {
  // Search & Filter states
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedDepartment, setSelectedDepartment] = useState<string>("ALL");
  const [selectedStatus, setSelectedStatus] = useState<string>("ALL");
  const [selectedEmploymentType, setSelectedEmploymentType] =
    useState<string>("ALL");
  const [selectedExperienceLevel, setSelectedExperienceLevel] =
    useState<string>("ALL");
  const [selectedWorkArrangement, setSelectedWorkArrangement] =
    useState<string>("ALL");

  // Expandable departments state
  const [expandedDepts, setExpandedDepts] = useState<Record<string, boolean>>({
    "product-research-requirements": true,
    "software-web-engineering": true,
  });

  // FAQ accordion state
  const [openFaqIndex, setOpenFaqIndex] = useState<number | null>(0);

  // Modal state
  const [modalOpen, setModalOpen] = useState(false);
  const [modalJob, setModalJob] = useState<StoredJobPosition | null>(null);
  const [modalGeneralTalentPool, setModalGeneralTalentPool] = useState(false);
  const [modalInitialDeptSlug, setModalInitialDeptSlug] = useState<
    string | undefined
  >(undefined);

  const openRoleApplication = (job: StoredJobPosition) => {
    if (job.recruitmentStatus === "CLOSED") return;
    setModalJob(job);
    setModalGeneralTalentPool(false);
    setModalInitialDeptSlug(job.departmentSlug);
    setModalOpen(true);
  };

  const openGeneralTalentPoolModal = (deptSlug?: string) => {
    setModalJob(null);
    setModalGeneralTalentPool(true);
    setModalInitialDeptSlug(deptSlug);
    setModalOpen(true);
  };

  // Distinct configured employment types, experience levels, and work arrangements
  const availableEmploymentTypes = useMemo(() => {
    const set = new Set<string>();
    initialPositions.forEach((p) => {
      if (p.employmentType) set.add(p.employmentType);
    });
    return Array.from(set);
  }, [initialPositions]);

  const availableExperienceLevels = useMemo(() => {
    const set = new Set<string>();
    initialPositions.forEach((p) => {
      if (p.experienceLevel) set.add(p.experienceLevel);
    });
    return Array.from(set);
  }, [initialPositions]);

  const availableWorkArrangements = useMemo(() => {
    const set = new Set<string>();
    initialPositions.forEach((p) => {
      if (p.workArrangement) set.add(p.workArrangement);
    });
    return Array.from(set);
  }, [initialPositions]);

  const filteredPositions = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return initialPositions.filter((pos) => {
      if (
        selectedDepartment !== "ALL" &&
        pos.departmentSlug !== selectedDepartment
      ) {
        return false;
      }
      if (
        selectedStatus !== "ALL" &&
        pos.recruitmentStatus !== (selectedStatus as RecruitmentStatus)
      ) {
        return false;
      }
      if (
        selectedEmploymentType !== "ALL" &&
        pos.employmentType !== selectedEmploymentType
      ) {
        return false;
      }
      if (
        selectedExperienceLevel !== "ALL" &&
        pos.experienceLevel !== selectedExperienceLevel
      ) {
        return false;
      }
      if (
        selectedWorkArrangement !== "ALL" &&
        pos.workArrangement !== selectedWorkArrangement
      ) {
        return false;
      }

      if (!q) return true;
      const haystack = [
        pos.title,
        pos.departmentName,
        pos.shortDescription,
        ...pos.skillTags,
        ...pos.toolsAndTech,
      ]
        .join(" ")
        .toLowerCase();
      return haystack.includes(q);
    });
  }, [
    initialPositions,
    searchQuery,
    selectedDepartment,
    selectedStatus,
    selectedEmploymentType,
    selectedExperienceLevel,
    selectedWorkArrangement,
  ]);

  const hasActiveFilters =
    searchQuery.trim().length > 0 ||
    selectedDepartment !== "ALL" ||
    selectedStatus !== "ALL" ||
    selectedEmploymentType !== "ALL" ||
    selectedExperienceLevel !== "ALL" ||
    selectedWorkArrangement !== "ALL";

  const clearAllFilters = () => {
    setSearchQuery("");
    setSelectedDepartment("ALL");
    setSelectedStatus("ALL");
    setSelectedEmploymentType("ALL");
    setSelectedExperienceLevel("ALL");
    setSelectedWorkArrangement("ALL");
  };

  const toggleDeptExpanded = (slug: string) => {
    setExpandedDepts((prev) => ({
      ...prev,
      [slug]: !prev[slug],
    }));
  };

  const jumpToDepartmentInBoard = (deptSlug: string) => {
    setSelectedDepartment(deptSlug);
    const el = document.getElementById("open-positions");
    if (el) {
      el.scrollIntoView({ behavior: "smooth" });
    }
  };

  return (
    <div className="min-h-screen bg-[#050810] text-slate-100">
      {/* =========================================================
          1. HERO SECTION
      ========================================================= */}
      <section className="relative overflow-hidden border-b border-white/10 pt-28 pb-20 md:pt-36 md:pb-28">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_20%_15%,rgba(0,163,255,0.16),transparent_48%),radial-gradient(circle_at_80%_25%,rgba(0,71,255,0.18),transparent_52%)]"
        />

        <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="max-w-4xl">
            <div className="inline-flex items-center gap-2 rounded-lg border border-sky-500/30 bg-sky-500/10 px-3.5 py-1.5 text-xs font-semibold uppercase tracking-[0.2em] text-sky-300">
              <span>CAREERS AT UDVRANTO</span>
            </div>

            <h1 className="mt-6 text-4xl font-extrabold tracking-tight text-white sm:text-5xl lg:text-6xl leading-[1.08]">
              Build the Impossible.{" "}
              <span className="bg-gradient-to-r from-[#38bdf8] via-[#00a3ff] to-[#0047ff] bg-clip-text text-transparent">
                Shape the Future.
              </span>
            </h1>

            <p className="mt-6 max-w-3xl text-base leading-relaxed text-slate-300 sm:text-lg">
              Join <strong className="text-white">UDVRANTO Studio</strong> — an
              ambitious software, artificial intelligence and game development
              studio crafting next-generation digital experiences, intelligent
              systems and interactive worlds.
            </p>

            <div className="mt-4 inline-flex items-center gap-2 text-xs font-medium text-slate-400">
              <span>Brand Slogan:</span>
              <span className="font-semibold italic text-sky-300">
                &ldquo;Crazy enough to build the impossible.&rdquo;
              </span>
            </div>

            <div className="mt-8 flex flex-wrap items-center gap-4">
              <a
                href="#open-positions"
                className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-[#00a3ff] to-[#0047ff] px-6 py-3.5 text-sm font-semibold text-white shadow-lg shadow-sky-500/20 transition hover:opacity-95 whitespace-nowrap shrink-0"
              >
                <span>Explore Open Positions</span>
                <ArrowRight className="h-4 w-4" />
              </a>
              <a
                href="#departments"
                className="inline-flex items-center gap-2 rounded-xl border border-white/15 bg-white/[0.04] px-6 py-3.5 text-sm font-semibold text-slate-200 transition hover:border-sky-400/50 hover:bg-white/[0.08] whitespace-nowrap shrink-0"
              >
                <span>Discover Our Teams</span>
              </a>
              <button
                type="button"
                onClick={() => openGeneralTalentPoolModal()}
                className="inline-flex items-center gap-2 rounded-xl border border-sky-500/30 bg-sky-500/10 px-5 py-3.5 text-sm font-semibold text-sky-300 transition hover:bg-sky-500/20 whitespace-nowrap shrink-0"
              >
                <span>Join Talent Pool</span>
              </button>
            </div>
          </div>

          {/* Highlight Metrics Strip */}
          <div className="mt-14 grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-5">
            <div className="rounded-2xl border border-white/10 bg-[#0b0f19]/90 p-5 backdrop-blur-md">
              <div className="text-2xl font-extrabold text-white sm:text-3xl tabular-nums">
                {initialStats.departmentsCount}
              </div>
              <div className="mt-1 text-xs font-medium uppercase tracking-wider text-slate-400">
                Career Departments
              </div>
            </div>

            <div className="rounded-2xl border border-white/10 bg-[#0b0f19]/90 p-5 backdrop-blur-md">
              <div className="text-2xl font-extrabold text-white sm:text-3xl tabular-nums">
                {initialStats.careerOpportunitiesCount}
              </div>
              <div className="mt-1 text-xs font-medium uppercase tracking-wider text-slate-400">
                Career Opportunities
              </div>
            </div>

            <div className="rounded-2xl border border-white/10 bg-[#0b0f19]/90 p-5 backdrop-blur-md">
              <div className="text-2xl font-extrabold text-white sm:text-3xl tabular-nums">
                {initialStats.technologyPlatformsCount}
              </div>
              <div className="mt-1 text-xs font-medium uppercase tracking-wider text-slate-400">
                Technology Platforms
              </div>
            </div>

            <div className="rounded-2xl border border-sky-500/30 bg-sky-500/[0.07] p-5 backdrop-blur-md">
              <div className="text-2xl font-extrabold text-sky-400 sm:text-3xl tabular-nums">
                {initialStats.activeVacanciesCount}
              </div>
              <div className="mt-1 text-xs font-medium uppercase tracking-wider text-sky-200">
                Active Approved Vacancies
              </div>
            </div>

            <div className="col-span-2 rounded-2xl border border-white/10 bg-[#0b0f19]/90 p-5 backdrop-blur-md sm:col-span-1">
              <div className="text-lg font-extrabold text-white sm:text-xl">
                One Shared Vision
              </div>
              <div className="mt-1 text-xs font-medium uppercase tracking-wider text-slate-400">
                Founded October 2026
              </div>
            </div>
          </div>

          {/* Product Ecosystem & Honest Status Strip */}
          <div className="mt-8 rounded-2xl border border-white/10 bg-[#0b0f19]/75 p-6">
            <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-center">
              <div>
                <h2 className="text-xs font-bold uppercase tracking-widest text-sky-400">
                  UDVRANTO STUDIO PRODUCT ECOSYSTEM
                </h2>
                <p className="mt-1 text-sm text-slate-300">
                  Every role contributes directly to our live platforms, Android
                  applications, games, and R&amp;D pipelines.
                </p>
              </div>
              <div className="flex flex-wrap gap-2 text-xs">
                <span className="rounded-lg border border-emerald-500/30 bg-emerald-500/10 px-3 py-1.5 text-emerald-300">
                  <strong>Live:</strong> UDVRANTO Studio (udvranto.com)
                </span>
                <span className="rounded-lg border border-emerald-500/30 bg-emerald-500/10 px-3 py-1.5 text-emerald-300">
                  <strong>Live:</strong> GameKhelbo (gamekhelbo.vip)
                </span>
                <span className="rounded-lg border border-emerald-500/30 bg-emerald-500/10 px-3 py-1.5 text-emerald-300">
                  <strong>Live:</strong> 4K Aesthetic Wallpaper (Android)
                </span>
                <span className="rounded-lg border border-sky-500/30 bg-sky-500/10 px-3 py-1.5 text-sky-300">
                  <strong>In Development:</strong> SyncMusic (Android)
                </span>
                <span className="rounded-lg border border-sky-500/30 bg-sky-500/10 px-3 py-1.5 text-sky-300">
                  <strong>In Development:</strong> GhostRise (2D Retro Mobile Game)
                </span>
                <span className="rounded-lg border border-sky-500/30 bg-sky-500/10 px-3 py-1.5 text-sky-300">
                  <strong>R&amp;D:</strong> Proprietary AI Agents &amp; Android Apps
                </span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* =========================================================
          2. DEPARTMENTS SECTION (7 DEPARTMENTS)
      ========================================================= */}
      <section
        id="departments"
        className="scroll-mt-24 border-b border-white/10 py-20"
      >
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col justify-between gap-4 md:flex-row md:items-end">
            <div>
              <div className="text-xs font-bold uppercase tracking-[0.2em] text-sky-400">
                STUDIO ARCHITECTURE
              </div>
              <h2 className="mt-2 text-3xl font-extrabold text-white sm:text-4xl">
                7 Specialized Career Departments
              </h2>
              <p className="mt-2 max-w-2xl text-sm text-slate-400 sm:text-base">
                Explore how our product research, engineering, AI, gaming, QA,
                design, and growth teams collaborate across 30 specialized
                roles.
              </p>
            </div>
            <div className="text-xs text-slate-400">
              Click any department to inspect its roles or filter the job board
              below.
            </div>
          </div>

          <div className="mt-10 grid gap-6 lg:grid-cols-2">
            {initialDepartments.map((dept) => {
              const IconComponent = getDepartmentIcon(dept.iconName);
              const deptRoles = initialPositions.filter(
                (p) => p.departmentSlug === dept.slug
              );
              const activeHiringRoles = deptRoles.filter(
                (p) =>
                  p.recruitmentStatus === "ACTIVELY_HIRING" &&
                  p.approvedVacancies > 0
              );
              const isExpanded = Boolean(expandedDepts[dept.slug]);

              return (
                <div
                  key={dept.slug}
                  className="flex flex-col justify-between rounded-2xl border border-white/10 bg-[#0b0f19]/90 p-6 transition hover:border-sky-500/40"
                >
                  <div>
                    <div className="flex items-start justify-between gap-4">
                      <div className="flex items-center gap-3.5">
                        <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl border border-sky-500/30 bg-sky-500/10 text-sky-400">
                          <IconComponent className="h-6 w-6" />
                        </div>
                        <div>
                          <div className="text-xs font-bold uppercase tracking-widest text-sky-400 tabular-nums">
                            DEPARTMENT {dept.code}
                          </div>
                          <h3 className="mt-0.5 text-lg font-bold text-white sm:text-xl">
                            {dept.name}
                          </h3>
                        </div>
                      </div>

                      <div className="flex flex-col items-end gap-1 text-right">
                        <span className="rounded-lg border border-white/10 bg-white/[0.04] px-2.5 py-1 text-xs font-semibold text-slate-300 tabular-nums whitespace-nowrap">
                          {deptRoles.length} Roles
                        </span>
                        {activeHiringRoles.length > 0 ? (
                          <span className="rounded-lg border border-emerald-500/30 bg-emerald-500/10 px-2.5 py-0.5 text-[11px] font-semibold text-emerald-300 tabular-nums whitespace-nowrap">
                            {activeHiringRoles.length} Actively Hiring
                          </span>
                        ) : (
                          <span className="text-[11px] text-slate-400 whitespace-nowrap">
                            Talent Pool Open
                          </span>
                        )}
                      </div>
                    </div>

                    <p className="mt-4 text-sm leading-relaxed text-slate-300">
                      {dept.description}
                    </p>

                    {/* Expandable Role List */}
                    {isExpanded && (
                      <div className="mt-5 space-y-2 border-t border-white/10 pt-4">
                        {deptRoles.map((role) => (
                          <div
                            key={role.slug}
                            className="flex items-center justify-between gap-3 rounded-xl border border-white/5 bg-[#050810]/70 px-3.5 py-2.5 text-xs transition hover:border-white/15"
                          >
                            <div className="flex items-center gap-2.5 min-w-0">
                              <span className="font-mono text-slate-500 tabular-nums">
                                #{String(role.roleNumber).padStart(2, "0")}
                              </span>
                              <Link
                                href={`/careers/${role.slug}`}
                                className="truncate font-semibold text-slate-200 hover:text-sky-400"
                              >
                                {role.title}
                              </Link>
                            </div>
                            <div className="flex items-center gap-2 shrink-0">
                              {role.recruitmentStatus === "ACTIVELY_HIRING" &&
                              role.approvedVacancies > 0 ? (
                                <span className="rounded-md border border-emerald-500/30 bg-emerald-500/10 px-2 py-0.5 text-[11px] font-semibold text-emerald-300 tabular-nums">
                                  Hiring ({role.approvedVacancies})
                                </span>
                              ) : role.recruitmentStatus === "TALENT_POOL" ? (
                                <span className="rounded-md border border-sky-500/25 bg-sky-500/10 px-2 py-0.5 text-[11px] font-medium text-sky-300">
                                  Talent Pool
                                </span>
                              ) : (
                                <span className="rounded-md border border-white/10 bg-white/5 px-2 py-0.5 text-[11px] text-slate-400">
                                  Closed
                                </span>
                              )}
                              <Link
                                href={`/careers/${role.slug}`}
                                className="text-sky-400 hover:text-sky-300 font-medium"
                              >
                                Details →
                              </Link>
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>

                  <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-white/10 pt-4">
                    <button
                      type="button"
                      onClick={() => toggleDeptExpanded(dept.slug)}
                      className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-300 hover:text-white"
                    >
                      {isExpanded ? (
                        <>
                          <span>Hide Department Roles</span>
                          <ChevronUp className="h-4 w-4" />
                        </>
                      ) : (
                        <>
                          <span>View All {deptRoles.length} Roles</span>
                          <ChevronDown className="h-4 w-4" />
                        </>
                      )}
                    </button>

                    <button
                      type="button"
                      onClick={() => jumpToDepartmentInBoard(dept.slug)}
                      className="inline-flex items-center gap-1 text-xs font-semibold text-sky-400 hover:text-sky-300"
                    >
                      <span>Filter in Job Board</span>
                      <ArrowRight className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* =========================================================
          3. INTERACTIVE JOB BOARD SECTION (ALL 30 ROLES)
      ========================================================= */}
      <section
        id="open-positions"
        className="scroll-mt-24 border-b border-white/10 py-20"
      >
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-end">
            <div>
              <div className="text-xs font-bold uppercase tracking-[0.2em] text-sky-400">
                CAREER OPPORTUNITIES &amp; TALENT POOL
              </div>
              <h2 className="mt-2 text-3xl font-extrabold text-white sm:text-4xl">
                Explore Our 30 Studio Roles
              </h2>
              <p className="mt-2 max-w-3xl text-sm text-slate-400 sm:text-base">
                Roles marked{" "}
                <span className="font-semibold text-emerald-300">
                  Actively Hiring
                </span>{" "}
                have immediate approved vacancies. Roles marked{" "}
                <span className="font-semibold text-sky-300">Talent Pool</span>{" "}
                accept applications continuously so qualified candidates are
                prioritized as new recruitment phases open.
              </p>
            </div>

            <div className="flex items-center gap-3">
              <div className="rounded-xl border border-white/10 bg-[#0b0f19] px-4 py-2.5 text-xs text-slate-300 tabular-nums">
                Showing{" "}
                <strong className="text-white">
                  {filteredPositions.length}
                </strong>{" "}
                of{" "}
                <strong className="text-white">
                  {initialPositions.length}
                </strong>{" "}
                positions
              </div>
            </div>
          </div>

          {/* Search & Filters Bar */}
          <div className="mt-8 rounded-2xl border border-white/10 bg-[#0b0f19] p-5">
            <div className="grid gap-4 md:grid-cols-12">
              {/* Keyword search */}
              <div className="relative md:col-span-5">
                <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search by role title, skill, engine, or tool (e.g. Kotlin, Unity, AI, QA)..."
                  aria-label="Search job positions"
                  className="w-full rounded-xl border border-white/10 bg-[#050810] pl-10 pr-9 py-2.5 text-sm text-white placeholder:text-slate-500 focus:border-sky-400 focus:outline-none"
                />
                {searchQuery && (
                  <button
                    type="button"
                    onClick={() => setSearchQuery("")}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-white"
                    aria-label="Clear search query"
                  >
                    <X className="h-4 w-4" />
                  </button>
                )}
              </div>

              {/* Department filter */}
              <div className="md:col-span-4">
                <select
                  value={selectedDepartment}
                  onChange={(e) => setSelectedDepartment(e.target.value)}
                  aria-label="Filter by department"
                  className="w-full rounded-xl border border-white/10 bg-[#050810] px-3.5 py-2.5 text-sm text-white focus:border-sky-400 focus:outline-none"
                >
                  <option value="ALL">All 7 Departments</option>
                  {initialDepartments.map((d) => (
                    <option key={d.slug} value={d.slug}>
                      {d.code} — {d.name}
                    </option>
                  ))}
                </select>
              </div>

              {/* Recruitment status filter */}
              <div className="md:col-span-3">
                <select
                  value={selectedStatus}
                  onChange={(e) => setSelectedStatus(e.target.value)}
                  aria-label="Filter by recruitment status"
                  className="w-full rounded-xl border border-white/10 bg-[#050810] px-3.5 py-2.5 text-sm text-white focus:border-sky-400 focus:outline-none"
                >
                  <option value="ALL">All Statuses</option>
                  <option value="ACTIVELY_HIRING">Actively Hiring</option>
                  <option value="TALENT_POOL">Talent Pool</option>
                  <option value="CLOSED">Closed</option>
                </select>
              </div>
            </div>

            {/* Optional secondary filters if configured by HR Admin + Clear all filters */}
            {(availableEmploymentTypes.length > 0 ||
              availableExperienceLevels.length > 0 ||
              availableWorkArrangements.length > 0 ||
              hasActiveFilters) && (
              <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-white/10 pt-4">
                <div className="flex flex-wrap items-center gap-3">
                  <span className="inline-flex items-center gap-1.5 text-xs text-slate-400">
                    <Filter className="h-3.5 w-3.5 text-sky-400" />
                    Quick Status:
                  </span>
                  {(
                    [
                      { id: "ALL", label: "All Roles" },
                      { id: "ACTIVELY_HIRING", label: "Actively Hiring" },
                      { id: "TALENT_POOL", label: "Talent Pool" },
                    ] as const
                  ).map((tab) => (
                    <button
                      key={tab.id}
                      type="button"
                      onClick={() => setSelectedStatus(tab.id)}
                      className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition whitespace-nowrap shrink-0 ${
                        selectedStatus === tab.id
                          ? "bg-sky-500 text-slate-950"
                          : "border border-white/10 bg-[#050810] text-slate-300 hover:border-white/25"
                      }`}
                    >
                      {tab.label}
                    </button>
                  ))}

                  {availableEmploymentTypes.length > 0 && (
                    <select
                      value={selectedEmploymentType}
                      onChange={(e) =>
                        setSelectedEmploymentType(e.target.value)
                      }
                      aria-label="Filter by employment type"
                      className="rounded-lg border border-white/10 bg-[#050810] px-3 py-1.5 text-xs text-white"
                    >
                      <option value="ALL">All Employment Types</option>
                      {availableEmploymentTypes.map((t) => (
                        <option key={t} value={t}>
                          {t}
                        </option>
                      ))}
                    </select>
                  )}

                  {availableExperienceLevels.length > 0 && (
                    <select
                      value={selectedExperienceLevel}
                      onChange={(e) =>
                        setSelectedExperienceLevel(e.target.value)
                      }
                      aria-label="Filter by experience level"
                      className="rounded-lg border border-white/10 bg-[#050810] px-3 py-1.5 text-xs text-white"
                    >
                      <option value="ALL">All Experience Levels</option>
                      {availableExperienceLevels.map((lvl) => (
                        <option key={lvl} value={lvl}>
                          {lvl}
                        </option>
                      ))}
                    </select>
                  )}

                  {availableWorkArrangements.length > 0 && (
                    <select
                      value={selectedWorkArrangement}
                      onChange={(e) =>
                        setSelectedWorkArrangement(e.target.value)
                      }
                      aria-label="Filter by work arrangement"
                      className="rounded-lg border border-white/10 bg-[#050810] px-3 py-1.5 text-xs text-white"
                    >
                      <option value="ALL">All Work Arrangements</option>
                      {availableWorkArrangements.map((w) => (
                        <option key={w} value={w}>
                          {w}
                        </option>
                      ))}
                    </select>
                  )}
                </div>

                {hasActiveFilters && (
                  <button
                    type="button"
                    onClick={clearAllFilters}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-rose-500/30 bg-rose-500/10 px-3 py-1.5 text-xs font-semibold text-rose-300 transition hover:bg-rose-500/20 whitespace-nowrap shrink-0"
                  >
                    <X className="h-3.5 w-3.5" />
                    <span>Clear all filters</span>
                  </button>
                )}
              </div>
            )}
          </div>

          {/* Job Cards Grid */}
          {filteredPositions.length === 0 ? (
            <div className="mt-8 rounded-2xl border border-white/10 bg-[#0b0f19] p-12 text-center">
              <Briefcase className="mx-auto h-10 w-10 text-slate-500" />
              <h3 className="mt-4 text-lg font-bold text-white">
                No Matching Roles Found
              </h3>
              <p className="mx-auto mt-2 max-w-md text-sm text-slate-400">
                No career positions match your current search or filter
                criteria. Try resetting your filters or submit your profile to
                our General Talent Pool.
              </p>
              <div className="mt-6 flex flex-wrap justify-center gap-3">
                <button
                  type="button"
                  onClick={clearAllFilters}
                  className="rounded-xl border border-white/15 bg-white/5 px-5 py-2.5 text-xs font-semibold text-white transition hover:bg-white/10"
                >
                  Clear All Filters
                </button>
                <button
                  type="button"
                  onClick={() => openGeneralTalentPoolModal()}
                  className="rounded-xl bg-gradient-to-r from-[#00a3ff] to-[#0047ff] px-5 py-2.5 text-xs font-semibold text-white shadow-lg transition hover:opacity-95"
                >
                  Join General Talent Pool
                </button>
              </div>
            </div>
          ) : (
            <div className="mt-8 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
              {filteredPositions.map((job) => {
                const isHiring =
                  job.recruitmentStatus === "ACTIVELY_HIRING" &&
                  job.approvedVacancies > 0;
                const isClosed = job.recruitmentStatus === "CLOSED";

                return (
                  <article
                    key={job.slug}
                    className="flex flex-col justify-between rounded-2xl border border-white/10 bg-[#0b0f19]/90 p-6 transition hover:-translate-y-0.5 hover:border-sky-500/40 hover:shadow-xl hover:shadow-sky-500/5"
                  >
                    <div>
                      {/* Top row: Department Badge + Status Badge */}
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <span className="rounded-md border border-white/10 bg-white/[0.04] px-2.5 py-1 text-[11px] font-semibold text-slate-300">
                          {job.departmentCode} · {job.departmentName}
                        </span>

                        {isHiring ? (
                          <span className="rounded-md border border-emerald-500/35 bg-emerald-500/10 px-2.5 py-1 text-[11px] font-semibold text-emerald-300 tabular-nums">
                            Actively Hiring · {job.approvedVacancies}{" "}
                            {job.approvedVacancies === 1
                              ? "Vacancy"
                              : "Vacancies"}
                          </span>
                        ) : isClosed ? (
                          <span className="rounded-md border border-white/15 bg-white/5 px-2.5 py-1 text-[11px] font-medium text-slate-400">
                            Closed
                          </span>
                        ) : (
                          <span className="rounded-md border border-sky-500/30 bg-sky-500/10 px-2.5 py-1 text-[11px] font-semibold text-sky-300">
                            Talent Pool
                          </span>
                        )}
                      </div>

                      {/* Title */}
                      <h3 className="mt-4 text-lg font-bold text-white">
                        <Link
                          href={`/careers/${job.slug}`}
                          className="transition hover:text-sky-400"
                        >
                          {job.title}
                        </Link>
                      </h3>

                      {/* Optional configured meta tags */}
                      {(job.employmentType ||
                        job.experienceLevel ||
                        job.workArrangement) && (
                        <div className="mt-2 flex flex-wrap gap-2 text-[11px] text-slate-400">
                          {job.employmentType && (
                            <span className="rounded bg-white/5 px-2 py-0.5">
                              {job.employmentType}
                            </span>
                          )}
                          {job.experienceLevel && (
                            <span className="rounded bg-white/5 px-2 py-0.5">
                              {job.experienceLevel}
                            </span>
                          )}
                          {job.workArrangement && (
                            <span className="rounded bg-white/5 px-2 py-0.5">
                              {job.workArrangement}
                            </span>
                          )}
                        </div>
                      )}

                      {/* Short Description */}
                      <p className="mt-3 text-sm leading-relaxed text-slate-300 line-clamp-3">
                        {job.shortDescription}
                      </p>

                      {/* Key Skill Tags */}
                      <div className="mt-4 flex flex-wrap gap-1.5">
                        {job.skillTags.slice(0, 5).map((tag) => (
                          <span
                            key={tag}
                            className="rounded-md border border-white/10 bg-[#050810] px-2.5 py-1 text-[11px] font-medium text-slate-300"
                          >
                            {tag}
                          </span>
                        ))}
                      </div>
                    </div>

                    {/* Action Footer */}
                    <div className="mt-6 flex items-center justify-between gap-3 border-t border-white/10 pt-4">
                      <Link
                        href={`/careers/${job.slug}`}
                        className="text-xs font-semibold text-slate-300 transition hover:text-sky-400 whitespace-nowrap shrink-0"
                      >
                        View Details →
                      </Link>

                      {isClosed ? (
                        <button
                          type="button"
                          disabled
                          className="cursor-not-allowed rounded-xl border border-white/10 bg-white/5 px-4 py-2 text-xs font-semibold text-slate-500 whitespace-nowrap shrink-0"
                        >
                          Closed
                        </button>
                      ) : (
                        <button
                          type="button"
                          onClick={() => openRoleApplication(job)}
                          className={`rounded-xl px-4 py-2 text-xs font-semibold transition whitespace-nowrap shrink-0 ${
                            isHiring
                              ? "bg-gradient-to-r from-[#00a3ff] to-[#0047ff] text-white shadow-md shadow-sky-500/15 hover:opacity-95"
                              : "border border-sky-500/35 bg-sky-500/10 text-sky-300 hover:bg-sky-500/20"
                          }`}
                        >
                          {isHiring ? "Apply Now" : "Apply for Talent Pool"}
                        </button>
                      )}
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </div>
      </section>

      {/* =========================================================
          4. WHY JOIN UDVRANTO (6 FEATURE CARDS)
      ========================================================= */}
      <section className="border-b border-white/10 py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="max-w-3xl">
            <div className="text-xs font-bold uppercase tracking-[0.2em] text-sky-400">
              WHY JOIN UDVRANTO STUDIO
            </div>
            <h2 className="mt-2 text-3xl font-extrabold text-white sm:text-4xl">
              Engineered for Builders Who Think Beyond Conventional Limits
            </h2>
            <p className="mt-3 text-sm text-slate-400 sm:text-base">
              We operate as an execution-focused product and R&amp;D studio
              where software engineers, AI researchers, game developers, and
              designers collaborate directly on first-party and client
              platforms.
            </p>
          </div>

          <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {WHY_JOIN_CARDS.map((card, idx) => (
              <div
                key={card.title}
                className="rounded-2xl border border-white/10 bg-[#0b0f19]/90 p-6 transition hover:border-sky-500/35"
              >
                <div className="flex items-center justify-between">
                  <span className="font-mono text-xs font-bold text-sky-400 tabular-nums">
                    0{idx + 1}
                  </span>
                  <Sparkles className="h-4 w-4 text-sky-400/70" />
                </div>
                <h3 className="mt-4 text-lg font-bold text-white">
                  {card.title}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-slate-300">
                  {card.description}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* =========================================================
          5. OUR ENGINEERING CULTURE (11-STEP LIFECYCLE)
      ========================================================= */}
      <section className="border-b border-white/10 py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="max-w-3xl">
            <div className="text-xs font-bold uppercase tracking-[0.2em] text-sky-400">
              OUR ENGINEERING CULTURE
            </div>
            <h2 className="mt-2 text-3xl font-extrabold text-white sm:text-4xl">
              How UDVRANTO Turns Ideas Into Production Reality
            </h2>
            <p className="mt-3 text-sm text-slate-400 sm:text-base">
              Every product at UDVRANTO Studio follows a disciplined 11-stage
              engineering and product lifecycle connecting deep research to
              post-launch growth.
            </p>
          </div>

          <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {ENGINEERING_LIFECYCLE_STEPS.map((item) => (
              <div
                key={item.step}
                className="rounded-2xl border border-white/10 bg-[#0b0f19]/80 p-5"
              >
                <div className="flex items-center gap-2.5">
                  <span className="inline-flex h-7 w-7 items-center justify-center rounded-lg border border-sky-500/30 bg-sky-500/10 font-mono text-xs font-bold text-sky-400 tabular-nums">
                    {item.step}
                  </span>
                  <h3 className="text-sm font-bold text-white">{item.title}</h3>
                </div>
                <p className="mt-3 text-xs leading-relaxed text-slate-400">
                  {item.description}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* =========================================================
          6. OUR HIRING PROCESS (6-STEP TIMELINE)
      ========================================================= */}
      <section className="border-b border-white/10 py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="max-w-3xl">
            <div className="text-xs font-bold uppercase tracking-[0.2em] text-sky-400">
              TRANSPARENT EVALUATION
            </div>
            <h2 className="mt-2 text-3xl font-extrabold text-white sm:text-4xl">
              Our 6-Stage Hiring Process
            </h2>
            <p className="mt-3 text-sm text-slate-400 sm:text-base">
              We respect candidates&apos; time and focus on demonstrated
              engineering, design, or strategic craft rather than trivia.
            </p>
          </div>

          <div className="mt-10 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {HIRING_PROCESS_STEPS.map((step) => (
              <div
                key={step.step}
                className="relative rounded-2xl border border-white/10 bg-[#0b0f19]/90 p-6"
              >
                <div className="flex items-center justify-between">
                  <span className="rounded-lg border border-sky-500/30 bg-sky-500/10 px-2.5 py-1 font-mono text-xs font-bold text-sky-300 tabular-nums">
                    STEP {step.step}
                  </span>
                </div>
                <h3 className="mt-4 text-lg font-bold text-white">
                  {step.title}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-slate-300">
                  {step.description}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* =========================================================
          7. TALENT POOL SECTION
      ========================================================= */}
      <section className="border-b border-white/10 py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="relative overflow-hidden rounded-3xl border border-sky-500/30 bg-gradient-to-br from-[#0b1326] via-[#0b0f19] to-[#050810] p-8 sm:p-12">
            <div className="grid items-center gap-8 lg:grid-cols-12">
              <div className="lg:col-span-8">
                <div className="inline-flex items-center gap-2 rounded-lg border border-sky-500/30 bg-sky-500/10 px-3 py-1 text-xs font-semibold uppercase tracking-widest text-sky-300">
                  <Users className="h-3.5 w-3.5" />
                  <span>UDVRANTO TALENT NETWORK</span>
                </div>
                <h2 className="mt-4 text-3xl font-extrabold text-white sm:text-4xl">
                  Don&apos;t See Your Perfect Role?
                </h2>
                <p className="mt-3 max-w-2xl text-sm leading-relaxed text-slate-300 sm:text-base">
                  Whether your preferred role is currently in Talent Pool status
                  or you bring a unique blend of software, AI, game development,
                  design, or growth expertise, submit a general Talent Pool
                  application. You can select your preferred department, specify
                  your area of expertise, upload your resume, and share your
                  portfolio links.
                </p>
                <p className="mt-3 text-xs text-slate-400">
                  Note: Joining the UDVRANTO Talent Pool expresses interest in
                  future opportunities and does not guarantee employment.
                </p>
              </div>

              <div className="flex flex-col items-start lg:col-span-4 lg:items-end">
                <button
                  type="button"
                  onClick={() => openGeneralTalentPoolModal()}
                  className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-[#00a3ff] to-[#0047ff] px-7 py-4 text-sm font-bold text-white shadow-xl shadow-sky-500/20 transition hover:opacity-95 whitespace-nowrap shrink-0"
                >
                  <span>Join Our Talent Pool</span>
                  <ArrowRight className="h-4 w-4" />
                </button>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* =========================================================
          8. FAQ SECTION (ACCESSIBLE ACCORDION)
      ========================================================= */}
      <section className="border-b border-white/10 py-20">
        <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8">
          <div className="text-center">
            <div className="text-xs font-bold uppercase tracking-[0.2em] text-sky-400">
              FREQUENTLY ASKED QUESTIONS
            </div>
            <h2 className="mt-2 text-3xl font-extrabold text-white sm:text-4xl">
              Recruitment &amp; Application FAQs
            </h2>
            <p className="mt-2 text-sm text-slate-400">
              Everything you need to know about applying to UDVRANTO Studio.
            </p>
          </div>

          <div className="mt-10 space-y-3">
            {CAREERS_FAQS.map((faq, idx) => {
              const isOpen = openFaqIndex === idx;
              const panelId = `careers-faq-panel-${idx}`;
              const buttonId = `careers-faq-btn-${idx}`;

              return (
                <div
                  key={faq.question}
                  className="rounded-2xl border border-white/10 bg-[#0b0f19]/90 overflow-hidden"
                >
                  <button
                    id={buttonId}
                    type="button"
                    aria-expanded={isOpen}
                    aria-controls={panelId}
                    onClick={() =>
                      setOpenFaqIndex((prev) => (prev === idx ? null : idx))
                    }
                    className="flex w-full items-center justify-between gap-4 px-6 py-4 text-left text-sm font-bold text-white transition hover:text-sky-300 sm:text-base"
                  >
                    <span>{faq.question}</span>
                    {isOpen ? (
                      <ChevronUp className="h-5 w-5 shrink-0 text-sky-400" />
                    ) : (
                      <ChevronDown className="h-5 w-5 shrink-0 text-slate-400" />
                    )}
                  </button>
                  {isOpen && (
                    <div
                      id={panelId}
                      role="region"
                      aria-labelledby={buttonId}
                      className="border-t border-white/10 px-6 py-4 text-sm leading-relaxed text-slate-300"
                    >
                      {faq.answer}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* =========================================================
          9. FINAL CALL TO ACTION
      ========================================================= */}
      <section className="py-20">
        <div className="mx-auto max-w-5xl px-4 text-center sm:px-6 lg:px-8">
          <div className="inline-flex items-center gap-2 rounded-lg border border-sky-500/30 bg-sky-500/10 px-3.5 py-1.5 text-xs font-semibold uppercase tracking-widest text-sky-300">
            <Rocket className="h-3.5 w-3.5" />
            <span>CRAZY ENOUGH TO BUILD THE IMPOSSIBLE</span>
          </div>
          <h2 className="mt-5 text-3xl font-extrabold text-white sm:text-5xl">
            Your Next Big Idea Starts Here.
          </h2>
          <p className="mx-auto mt-4 max-w-2xl text-base text-slate-300">
            Ready to build high-craft software, intelligent AI agents, and
            immersive games with UDVRANTO Studio? Explore our open positions or
            register your profile in the Talent Pool today.
          </p>
          <div className="mt-8 flex flex-wrap items-center justify-center gap-4">
            <a
              href="#open-positions"
              className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-[#00a3ff] to-[#0047ff] px-7 py-3.5 text-sm font-semibold text-white shadow-lg shadow-sky-500/20 transition hover:opacity-95 whitespace-nowrap shrink-0"
            >
              <span>View Open Positions</span>
              <ArrowRight className="h-4 w-4" />
            </a>
            <button
              type="button"
              onClick={() => openGeneralTalentPoolModal()}
              className="inline-flex items-center gap-2 rounded-xl border border-white/15 bg-white/[0.05] px-7 py-3.5 text-sm font-semibold text-white transition hover:border-sky-400/50 hover:bg-white/[0.1] whitespace-nowrap shrink-0"
            >
              <Globe className="h-4 w-4 text-sky-400" />
              <span>Join Talent Pool</span>
            </button>
          </div>
        </div>
      </section>

      {/* Application Modal */}
      <JobApplicationModal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        job={modalJob}
        departments={initialDepartments}
        isGeneralTalentPool={modalGeneralTalentPool}
        initialDepartmentSlug={modalInitialDeptSlug}
      />
    </div>
  );
}
