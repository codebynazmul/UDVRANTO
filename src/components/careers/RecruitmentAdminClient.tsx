"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import {
  AlertCircle,
  Archive,
  Briefcase,
  Calendar,
  CheckCircle2,
  ClipboardCheck,
  Download,
  Edit3,
  ExternalLink,
  FileText,
  Filter,
  Kanban,
  Layers,
  Loader2,
  Lock,
  LogOut,
  Mail,
  MessageSquarePlus,
  Plus,
  RefreshCw,
  Search,
  Shield,
  Sparkles,
  Trash2,
  UserCheck,
  Users,
  X,
} from "lucide-react";

import {
  PIPELINE_STAGES,
  PROPOSED_RECRUITMENT_PHASES,
  type AdminRole,
  type PipelineStatus,
  type ProposedPhaseId,
  type RecruitmentStatus,
} from "@/data/careers-seed";
import type {
  StoredApplication,
  StoredAuditLog,
  StoredDepartment,
  StoredJobPosition,
} from "@/lib/recruitment-store";

interface AdminUserSummary {
  id: string;
  email: string;
  name: string;
  role: AdminRole;
  departmentSlug: string | null;
  isActive: boolean;
  lastLoginAt: string | null;
  createdAt: string;
}

interface OverviewPayload {
  currentUser: {
    id: string;
    email: string;
    name: string;
    role: AdminRole;
    departmentSlug: string | null;
  };
  stats: {
    totalApplications: number;
    archivedApplications: number;
    activeVacancies: number;
    activelyHiringRolesCount: number;
    pendingReviews: number;
    shortlistedCandidates: number;
    technicalAssessments: number;
    interviewsScheduled: number;
    selectedCandidates: number;
    rejectedCandidates: number;
    talentPoolEntries: number;
  };
  departments: StoredDepartment[];
  positions: StoredJobPosition[];
  proposedPhases: typeof PROPOSED_RECRUITMENT_PHASES;
  applications: Pick<StoredApplication,
    "id" | "referenceId" | "fullName" | "email" | "cityCountry" |
    "appliedPositionTitle" | "preferredDepartmentName" | "experienceLevel" |
    "preferredEmployment" | "pipelineStatus" | "assignedLeadName" | "createdAt" | "technicalSkills"
  >[];
  page: number;
  pageCount: number;
  matchedApplications: number;
  adminUsers: AdminUserSummary[];
  auditLogs: StoredAuditLog[];
}

export function RecruitmentAdminClient() {
  // In-memory session token (never persisted to localStorage/sessionStorage per security rules)
  const [bearerToken, setBearerToken] = useState<string | null>(null);

  // Auth form fields
  const [authEmail, setAuthEmail] = useState("");
  const [authPassword, setAuthPassword] = useState("");
  const [authLoading, setAuthLoading] = useState(false);
  const [authError, setAuthError] = useState<string | null>(null);

  // Dashboard data
  const [overview, setOverview] = useState<OverviewPayload | null>(null);
  const [loadingOverview, setLoadingOverview] = useState(false);
  const [bannerNotice, setBannerNotice] = useState<{
    type: "success" | "error";
    text: string;
  } | null>(null);

  // Active workspace tab
  const [activeTab, setActiveTab] = useState<
    "applications" | "pipeline" | "jobs" | "phases" | "team"
  >("applications");

  // Applications filter states
  const [appSearch, setAppSearch] = useState("");
  const [appDeptFilter, setAppDeptFilter] = useState("ALL");
  const [appStatusFilter, setAppStatusFilter] = useState("ALL");
  const [appPage, setAppPage] = useState(1);
  const [showArchived, setShowArchived] = useState(false);

  // Selected candidate drawer
  const [selectedAppId, setSelectedAppId] = useState<string | null>(null);
  const [selectedDetails, setSelectedDetails] = useState<StoredApplication | null>(null);
  const [statusReason, setStatusReason] = useState("");
  const [notifyCandidateOnStatus, setNotifyCandidateOnStatus] = useState(false);
  const [newHrNote, setNewHrNote] = useState("");

  // Assessment form
  const [assessTitle, setAssessTitle] = useState("");
  const [assessScore, setAssessScore] = useState("");
  const [assessOutcome, setAssessOutcome] = useState<
    "PENDING" | "PASSED" | "NEEDS_REVIEW" | "FAILED"
  >("PASSED");
  const [assessUrl, setAssessUrl] = useState("");
  const [assessFeedback, setAssessFeedback] = useState("");

  // Interview form
  const [intStage, setIntStage] = useState<
    "HR_SCREENING" | "DEPARTMENT_LEAD_INTERVIEW" | "FOUNDER_REVIEW"
  >("DEPARTMENT_LEAD_INTERVIEW");
  const [intDateTime, setIntDateTime] = useState("");
  const [intDuration, setIntDuration] = useState("45");
  const [intMeetingLink, setIntMeetingLink] = useState("");
  const [intInterviewer, setIntInterviewer] = useState("");
  const [intNotes, setIntNotes] = useState("");
  const [intSendEmail, setIntSendEmail] = useState(true);

  // Job Editor modal state
  const [editingJob, setEditingJob] = useState<StoredJobPosition | null>(null);
  const [creatingNewJob, setCreatingNewJob] = useState(false);
  const [jobFormTitle, setJobFormTitle] = useState("");
  const [jobFormDeptSlug, setJobFormDeptSlug] = useState(
    "software-web-engineering"
  );
  const [jobFormStatus, setJobFormStatus] =
    useState<RecruitmentStatus>("TALENT_POOL");
  const [jobFormVacancies, setJobFormVacancies] = useState<number>(0);
  const [jobFormEmploymentType, setJobFormEmploymentType] = useState("");
  const [jobFormExperienceLevel, setJobFormExperienceLevel] = useState("");
  const [jobFormWorkArrangement, setJobFormWorkArrangement] = useState("");
  const [jobFormDeadline, setJobFormDeadline] = useState("");
  const [jobFormShortDesc, setJobFormShortDesc] = useState("");
  const [jobFormOverview, setJobFormOverview] = useState("");
  const [jobFormResponsibilities, setJobFormResponsibilities] = useState("");
  const [jobFormTechnicalSkills, setJobFormTechnicalSkills] = useState("");
  const [jobFormQualifications, setJobFormQualifications] = useState("");
  const [jobFormTools, setJobFormTools] = useState("");
  const [jobFormCustomQuestions, setJobFormCustomQuestions] = useState("");
  const [jobFormPublished, setJobFormPublished] = useState(true);

  // Team RBAC user creation state
  const [newAdminName, setNewAdminName] = useState("");
  const [newAdminEmail, setNewAdminEmail] = useState("");
  const [newAdminPassword, setNewAdminPassword] = useState("");
  const [newAdminRole, setNewAdminRole] = useState<AdminRole>("HR_ADMIN");
  const [newAdminDeptSlug, setNewAdminDeptSlug] = useState(
    "software-web-engineering"
  );
  const [busyAction, setBusyAction] = useState(false);

  const overviewRequest = useRef(0);
  const searchParams = new URLSearchParams({ page: String(appPage) });
  if (activeTab === "applications") {
    searchParams.set("q", appSearch);
    searchParams.set("archived", String(showArchived));
    if (appDeptFilter !== "ALL") searchParams.set("department", appDeptFilter);
    if (appStatusFilter !== "ALL") searchParams.set("status", appStatusFilter);
  }
  const overviewQuery = searchParams.toString();

  const fetchOverview = useCallback(async (token: string) => {
    const requestId = ++overviewRequest.current;
    setLoadingOverview(true);
    try {
      const res = await fetch(`/api/recruitment/admin/overview?${overviewQuery}`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      const data = await res.json();
      if (requestId !== overviewRequest.current) return;
      if (!res.ok || !data.ok) {
        if (res.status === 401) {
          setBearerToken(null);
          setOverview(null);
          setSelectedAppId(null);
        }
        throw new Error(data.error || "Failed to load recruitment dashboard.");
      }
      setOverview(data);
    } catch (err) {
      if (requestId !== overviewRequest.current) return;
      setBannerNotice({
        type: "error",
        text: err instanceof Error ? err.message : "Could not load recruitment dashboard data.",
      });
    } finally {
      if (requestId === overviewRequest.current) setLoadingOverview(false);
    }
  }, [overviewQuery]);

  useEffect(() => {
    if (!bearerToken) return;
    const timer = window.setTimeout(() => { void fetchOverview(bearerToken); }, 200);
    return () => {
      window.clearTimeout(timer);
      overviewRequest.current++;
    };
  }, [bearerToken, fetchOverview]);

  useEffect(() => {
    if (!bearerToken || !selectedAppId) return;
    const controller = new AbortController();
    const url = `/api/recruitment/admin/applications?${new URLSearchParams({ id: selectedAppId })}`;
    async function loadApplication() {
      try {
        const res = await fetch(url, {
          headers: { Authorization: `Bearer ${bearerToken}` },
          signal: controller.signal,
        });
        const data = await res.json();
        if (!res.ok || !data.ok) throw new Error(data.error || "Could not load candidate profile.");
        if (!controller.signal.aborted) setSelectedDetails(data.application);
      } catch (err) {
        if (controller.signal.aborted) return;
        setSelectedAppId(null);
        setBannerNotice({
          type: "error",
          text: err instanceof Error ? err.message : "Could not load candidate profile.",
        });
      }
    }
    void loadApplication();
    return () => controller.abort();
  }, [bearerToken, selectedAppId]);

  const handleAuthSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError(null);
    setBannerNotice(null);
    setAuthLoading(true);

    try {
      const res = await fetch("/api/recruitment/admin/auth", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "login",
          email: authEmail.trim(),
          password: authPassword,
        }),
      });
      const data = await res.json();
      if (!res.ok || !data.ok) {
        throw new Error(data.error || "Authentication failed.");
      }

      setBearerToken(data.token);
      setAuthPassword("");
    } catch (err) {
      setAuthError(
        err instanceof Error ? err.message : "Authentication error."
      );
    } finally {
      setAuthLoading(false);
    }
  };

  const handleLogout = async () => {
    if (bearerToken) {
      try {
        await fetch("/api/recruitment/admin/auth", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${bearerToken}`,
          },
          body: JSON.stringify({ action: "logout" }),
        });
      } catch {
        // ignore
      }
    }
    overviewRequest.current++;
    setBearerToken(null);
    setOverview(null);
    setSelectedAppId(null);
    setSelectedDetails(null);
  };

  const selectedApplication = selectedDetails?.id === selectedAppId ? selectedDetails : null;

  const openApplication = (id: string) => {
    setSelectedDetails(null);
    setSelectedAppId(id);
  };

  const handleDownloadResume = async (
    documentId: string,
    fallbackFileName: string
  ) => {
    if (!bearerToken) return;
    try {
      const res = await fetch(`/api/recruitment/resumes/${documentId}`, {
        headers: {
          Authorization: `Bearer ${bearerToken}`,
        },
      });
      if (!res.ok) {
        const errData = await res.json().catch(() => ({}));
        throw new Error(errData.error || "Unable to download private resume.");
      }
      const blob = await res.blob();
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = fallbackFileName;
      document.body.appendChild(a);
      a.click();
      a.remove();
      URL.revokeObjectURL(url);
    } catch (err) {
      setBannerNotice({
        type: "error",
        text:
          err instanceof Error
            ? err.message
            : "Error downloading private resume.",
      });
    }
  };

  const handleExportCsv = async () => {
    if (!bearerToken) return;
    try {
      const res = await fetch("/api/recruitment/admin/export", {
        headers: {
          Authorization: `Bearer ${bearerToken}`,
        },
      });
      if (!res.ok) {
        const errData = await res.json().catch(() => ({}));
        throw new Error(errData.error || "Unable to export CSV.");
      }
      const blob = await res.blob();
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `udvranto-recruitment-${new Date().toISOString().slice(0, 10)}.csv`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      URL.revokeObjectURL(url);
    } catch (err) {
      setBannerNotice({
        type: "error",
        text: err instanceof Error ? err.message : "CSV export failed.",
      });
    }
  };

  const performApplicationAction = async (
    payload: Record<string, unknown>,
    successMessage: string
  ) => {
    if (!bearerToken) return false;
    setBusyAction(true);
    setBannerNotice(null);
    try {
      const res = await fetch("/api/recruitment/admin/applications", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${bearerToken}`,
        },
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      if (!res.ok || !data.ok) {
        throw new Error(data.error || "Operation failed.");
      }
      if (data.emailResult && !data.emailResult.delivered) {
        setBannerNotice({
          type: "error",
          text: payload.action === "send_interview_invite"
            ? "The invitation could not be sent. Try again once email delivery is available."
            : "Changes saved. The candidate email could not be sent.",
        });
      } else {
        setBannerNotice({ type: "success", text: successMessage });
      }
      if (data.deletedId) {
        setSelectedAppId(null);
        setSelectedDetails(null);
      } else if (data.application) {
        setSelectedDetails((current) => current?.id === data.application.id ? data.application : current);
      }
      if (payload.action !== "send_interview_invite") await fetchOverview(bearerToken);
      return true;
    } catch (err) {
      setBannerNotice({
        type: "error",
        text: err instanceof Error ? err.message : "Action failed.",
      });
      return false;
    } finally {
      setBusyAction(false);
    }
  };

  const openJobEditor = (job: StoredJobPosition) => {
    setCreatingNewJob(false);
    setEditingJob(job);
    setJobFormTitle(job.title);
    setJobFormDeptSlug(job.departmentSlug);
    setJobFormStatus(job.recruitmentStatus);
    setJobFormVacancies(job.approvedVacancies);
    setJobFormEmploymentType(job.employmentType || "");
    setJobFormExperienceLevel(job.experienceLevel || "");
    setJobFormWorkArrangement(job.workArrangement || "");
    setJobFormDeadline(job.applicationDeadline || "");
    setJobFormShortDesc(job.shortDescription);
    setJobFormOverview(job.overview);
    setJobFormResponsibilities(job.responsibilities.join("\n"));
    setJobFormTechnicalSkills(job.technicalSkills.join("\n"));
    setJobFormQualifications(job.preferredQualifications.join("\n"));
    setJobFormTools(job.toolsAndTech.join(", "));
    setJobFormCustomQuestions(job.customScreeningQuestions.join("\n"));
    setJobFormPublished(job.isPublished);
  };

  const openCreateJobModal = () => {
    setEditingJob(null);
    setCreatingNewJob(true);
    setJobFormTitle("");
    setJobFormDeptSlug(
      overview?.departments[0]?.slug || "software-web-engineering"
    );
    setJobFormStatus("TALENT_POOL");
    setJobFormVacancies(0);
    setJobFormEmploymentType("");
    setJobFormExperienceLevel("");
    setJobFormWorkArrangement("");
    setJobFormDeadline("");
    setJobFormShortDesc("");
    setJobFormOverview("");
    setJobFormResponsibilities("");
    setJobFormTechnicalSkills("");
    setJobFormQualifications("");
    setJobFormTools("");
    setJobFormCustomQuestions("");
    setJobFormPublished(true);
  };

  const handleSaveJob = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!bearerToken) return;
    setBusyAction(true);
    setBannerNotice(null);

    try {
      const payload = {
        action: creatingNewJob ? "create_job" : "update_job",
        slug: editingJob?.slug,
        title: jobFormTitle.trim(),
        departmentSlug: jobFormDeptSlug,
        recruitmentStatus: jobFormStatus,
        approvedVacancies:
          jobFormStatus === "ACTIVELY_HIRING"
            ? Math.max(1, Number(jobFormVacancies || 1))
            : 0,
        employmentType: jobFormEmploymentType.trim(),
        experienceLevel: jobFormExperienceLevel.trim(),
        workArrangement: jobFormWorkArrangement.trim(),
        applicationDeadline: jobFormDeadline.trim(),
        shortDescription: jobFormShortDesc.trim(),
        overview: jobFormOverview.trim(),
        responsibilities: jobFormResponsibilities
          .split("\n")
          .map((s) => s.trim())
          .filter(Boolean),
        technicalSkills: jobFormTechnicalSkills
          .split("\n")
          .map((s) => s.trim())
          .filter(Boolean),
        preferredQualifications: jobFormQualifications
          .split("\n")
          .map((s) => s.trim())
          .filter(Boolean),
        toolsAndTech: jobFormTools
          .split(",")
          .map((s) => s.trim())
          .filter(Boolean),
        customScreeningQuestions: jobFormCustomQuestions
          .split("\n")
          .map((s) => s.trim())
          .filter(Boolean),
        isPublished: jobFormPublished,
      };

      const res = await fetch("/api/recruitment/admin/jobs", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${bearerToken}`,
        },
        body: JSON.stringify(payload),
      });

      const data = await res.json();
      if (!res.ok || !data.ok) {
        throw new Error(data.error || "Failed to save job position.");
      }

      setEditingJob(null);
      setCreatingNewJob(false);
      setBannerNotice({
        type: "success",
        text: creatingNewJob
          ? `Created new role "${jobFormTitle}".`
          : `Updated role "${jobFormTitle}".`,
      });
      await fetchOverview(bearerToken);
    } catch (err) {
      setBannerNotice({
        type: "error",
        text: err instanceof Error ? err.message : "Failed to save job.",
      });
    } finally {
      setBusyAction(false);
    }
  };

  const handleTogglePhase = async (
    phaseId: ProposedPhaseId,
    mode: "ACTIVATE" | "REVERT_TO_TALENT_POOL"
  ) => {
    if (!bearerToken) return;
    setBusyAction(true);
    setBannerNotice(null);
    try {
      const res = await fetch("/api/recruitment/admin/jobs", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${bearerToken}`,
        },
        body: JSON.stringify({
          action: "toggle_phase",
          phaseId,
          mode,
        }),
      });
      const data = await res.json();
      if (!res.ok || !data.ok) {
        throw new Error(data.error || "Could not update recruitment phase.");
      }
      setBannerNotice({
        type: "success",
        text:
          mode === "ACTIVATE"
            ? `Activated ${phaseId.replace("_", " ")} vacancies on the public Careers page.`
            : `Reverted ${phaseId.replace("_", " ")} roles back to Talent Pool mode.`,
      });
      await fetchOverview(bearerToken);
    } catch (err) {
      setBannerNotice({
        type: "error",
        text: err instanceof Error ? err.message : "Phase update failed.",
      });
    } finally {
      setBusyAction(false);
    }
  };

  const handleResetAllToTalentPool = async () => {
    if (!bearerToken) return;
    setBusyAction(true);
    setBannerNotice(null);
    try {
      const res = await fetch("/api/recruitment/admin/jobs", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${bearerToken}`,
        },
        body: JSON.stringify({
          action: "reset_all_to_talent_pool",
        }),
      });
      const data = await res.json();
      if (!res.ok || !data.ok) {
        throw new Error(data.error || "Reset failed.");
      }
      setBannerNotice({
        type: "success",
        text: "All 30 positions have been reset to Talent Pool mode (0 active vacancies).",
      });
      await fetchOverview(bearerToken);
    } catch (err) {
      setBannerNotice({
        type: "error",
        text: err instanceof Error ? err.message : "Reset failed.",
      });
    } finally {
      setBusyAction(false);
    }
  };

  const handleCreateAdminUser = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!bearerToken) return;
    setBusyAction(true);
    setBannerNotice(null);
    try {
      const res = await fetch("/api/recruitment/admin/users", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${bearerToken}`,
        },
        body: JSON.stringify({
          action: "create_user",
          name: newAdminName.trim(),
          email: newAdminEmail.trim(),
          password: newAdminPassword,
          role: newAdminRole,
          departmentSlug:
            newAdminRole === "DEPARTMENT_LEAD" ? newAdminDeptSlug : null,
        }),
      });
      const data = await res.json();
      if (!res.ok || !data.ok) {
        throw new Error(data.error || "Could not create reviewer account.");
      }
      setNewAdminName("");
      setNewAdminEmail("");
      setNewAdminPassword("");
      setBannerNotice({
        type: "success",
        text: `Created ${newAdminRole} account for ${newAdminEmail}.`,
      });
      await fetchOverview(bearerToken);
    } catch (err) {
      setBannerNotice({
        type: "error",
        text: err instanceof Error ? err.message : "Failed to create account.",
      });
    } finally {
      setBusyAction(false);
    }
  };

  // =========================================================
  // RENDER: LOADING OR AUTHENTICATION SCREEN
  // =========================================================
  if (bearerToken && !overview && !bannerNotice) {
    return <div role="status" className="grid min-h-screen place-items-center bg-[#050810] text-slate-200">Loading recruitment dashboard…</div>;
  }

  if (!bearerToken || !overview) {
    return (
      <div className="flex min-h-screen flex-col justify-center bg-[#050810] px-4 py-12 text-slate-100">
        <div className="mx-auto w-full max-w-md rounded-2xl border border-white/10 bg-[#0b0f19] p-8 shadow-2xl">
          <div className="flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl border border-sky-500/30 bg-sky-500/10 text-sky-400">
              <Lock className="h-5 w-5" />
            </div>
            <div>
              <div className="text-xs font-bold uppercase tracking-widest text-sky-400">
                UDVRANTO STUDIO · HR PORTAL
              </div>
              <h1 className="text-xl font-extrabold text-white">
                Recruitment Admin Sign-In
              </h1>
            </div>
          </div>

          <p className="mt-4 text-xs leading-relaxed text-slate-400">
            Sign in to manage vacancies, evaluate candidates, and download private resumes.
          </p>

          {(authError || bannerNotice?.type === "error") && (
            <div className="mt-4 flex items-start gap-2.5 rounded-xl border border-rose-500/40 bg-rose-500/10 p-3.5 text-xs text-rose-200">
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-rose-400" />
              <span>{authError || bannerNotice?.text}</span>
            </div>
          )}

          <form onSubmit={handleAuthSubmit} className="mt-6 space-y-4">
            <div>
              <label className="block text-xs font-medium text-slate-300">
                Administrator Email (optional for the deployment Founder)
              </label>
              <input
                type="email"
                value={authEmail}
                onChange={(e) => setAuthEmail(e.target.value)}
                placeholder="founder@udvranto.com"
                className="mt-1.5 w-full rounded-xl border border-white/10 bg-[#050810] px-3.5 py-2.5 text-sm text-white placeholder:text-slate-500 focus:border-sky-400 focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-300">
                Administrator Password *
              </label>
              <input
                type="password"
                required
                value={authPassword}
                onChange={(e) => setAuthPassword(e.target.value)}
                placeholder="••••••••••••"
                className="mt-1.5 w-full rounded-xl border border-white/10 bg-[#050810] px-3.5 py-2.5 text-sm text-white placeholder:text-slate-500 focus:border-sky-400 focus:outline-none"
              />
            </div>

            <button
              type="submit"
              disabled={authLoading}
              className="flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-[#00a3ff] to-[#0047ff] px-5 py-3 text-sm font-semibold text-white shadow-lg transition hover:opacity-95 disabled:opacity-50"
            >
              {authLoading ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  <span>Authenticating...</span>
                </>
              ) : (
                <>
                  <Shield className="h-4 w-4" />
                  <span>Sign In to Recruitment Admin</span>
                </>
              )}
            </button>
          </form>

          <div className="mt-6 border-t border-white/10 pt-4 text-center">
            <Link
              href="/careers"
              className="text-xs font-medium text-sky-400 hover:text-sky-300"
            >
              ← Return to Public Careers Portal (/careers)
            </Link>
          </div>
        </div>
      </div>
    );
  }

  const canManageJobsAndPhases =
    overview.currentUser.role === "FOUNDER" ||
    overview.currentUser.role === "HR_ADMIN";

  // =========================================================
  // RENDER: AUTHENTICATED HR DASHBOARD
  // =========================================================
  return (
    <div className="min-h-screen bg-[#050810] text-slate-100">
      {/* Top Admin Header */}
      <header className="sticky top-0 z-30 border-b border-white/10 bg-[#0b0f19]/95 backdrop-blur-md">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-4 px-4 py-4 sm:px-6 lg:px-8">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-sky-500/30 bg-sky-500/10 text-sky-400">
              <Shield className="h-5 w-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="text-xs font-bold uppercase tracking-widest text-sky-400">
                  UDVRANTO RECRUITMENT ADMIN
                </span>
                <span className="rounded-md border border-sky-500/30 bg-sky-500/10 px-2 py-0.5 text-[10px] font-bold text-sky-300">
                  {overview.currentUser.role}
                </span>
              </div>
              <div className="text-sm font-bold text-white">
                {overview.currentUser.name} ({overview.currentUser.email})
              </div>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <Link
              href="/careers"
              target="_blank"
              className="inline-flex items-center gap-1.5 rounded-xl border border-white/10 bg-white/5 px-3.5 py-2 text-xs font-semibold text-slate-200 transition hover:border-sky-400/40 whitespace-nowrap shrink-0"
            >
              <span>Public /careers</span>
              <ExternalLink className="h-3.5 w-3.5" />
            </Link>

            {canManageJobsAndPhases && (
              <button
                type="button"
                onClick={handleExportCsv}
                className="inline-flex items-center gap-1.5 rounded-xl border border-emerald-500/30 bg-emerald-500/10 px-3.5 py-2 text-xs font-semibold text-emerald-300 transition hover:bg-emerald-500/20 whitespace-nowrap shrink-0"
              >
                <Download className="h-3.5 w-3.5" />
                <span>Export CSV</span>
              </button>
            )}

            <button
              type="button"
              onClick={() => fetchOverview(bearerToken)}
              disabled={loadingOverview}
              className="inline-flex items-center gap-1.5 rounded-xl border border-white/10 bg-white/5 px-3.5 py-2 text-xs font-semibold text-slate-200 transition hover:bg-white/10 whitespace-nowrap shrink-0"
            >
              <RefreshCw
                className={`h-3.5 w-3.5 ${loadingOverview ? "animate-spin" : ""}`}
              />
              <span>Refresh</span>
            </button>

            <button
              type="button"
              onClick={handleLogout}
              className="inline-flex items-center gap-1.5 rounded-xl border border-rose-500/30 bg-rose-500/10 px-3.5 py-2 text-xs font-semibold text-rose-300 transition hover:bg-rose-500/20 whitespace-nowrap shrink-0"
            >
              <LogOut className="h-3.5 w-3.5" />
              <span>Sign Out</span>
            </button>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8 space-y-8">
        {bannerNotice && (
          <div
            className={`flex items-center justify-between gap-4 rounded-xl border p-4 text-xs font-medium ${
              bannerNotice.type === "success"
                ? "border-emerald-500/35 bg-emerald-500/10 text-emerald-200"
                : "border-rose-500/40 bg-rose-500/10 text-rose-200"
            }`}
          >
            <span>{bannerNotice.text}</span>
            <button
              type="button"
              onClick={() => setBannerNotice(null)}
              className="text-slate-400 hover:text-white"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        )}

        {/* 9 KPI Overview Cards */}
        <section className="grid grid-cols-2 gap-3.5 sm:grid-cols-3 lg:grid-cols-5">
          <div className="rounded-2xl border border-white/10 bg-[#0b0f19] p-4">
            <div className="text-xs text-slate-400">Total Applications</div>
            <div className="mt-1 text-2xl font-extrabold text-white tabular-nums">
              {overview.stats.totalApplications}
            </div>
          </div>

          <div className="rounded-2xl border border-emerald-500/30 bg-emerald-500/[0.06] p-4">
            <div className="text-xs text-emerald-300">Active Vacancies</div>
            <div className="mt-1 text-2xl font-extrabold text-emerald-400 tabular-nums">
              {overview.stats.activeVacancies}
            </div>
            <div className="text-[11px] text-slate-400 tabular-nums">
              across {overview.stats.activelyHiringRolesCount} active roles
            </div>
          </div>

          <div className="rounded-2xl border border-white/10 bg-[#0b0f19] p-4">
            <div className="text-xs text-slate-400">Pending Reviews</div>
            <div className="mt-1 text-2xl font-extrabold text-sky-400 tabular-nums">
              {overview.stats.pendingReviews}
            </div>
          </div>

          <div className="rounded-2xl border border-white/10 bg-[#0b0f19] p-4">
            <div className="text-xs text-slate-400">Shortlisted</div>
            <div className="mt-1 text-2xl font-extrabold text-white tabular-nums">
              {overview.stats.shortlistedCandidates}
            </div>
          </div>

          <div className="rounded-2xl border border-white/10 bg-[#0b0f19] p-4">
            <div className="text-xs text-slate-400">Technical Assessments</div>
            <div className="mt-1 text-2xl font-extrabold text-amber-300 tabular-nums">
              {overview.stats.technicalAssessments}
            </div>
          </div>

          <div className="rounded-2xl border border-white/10 bg-[#0b0f19] p-4">
            <div className="text-xs text-slate-400">Interviews Stage</div>
            <div className="mt-1 text-2xl font-extrabold text-indigo-300 tabular-nums">
              {overview.stats.interviewsScheduled}
            </div>
          </div>

          <div className="rounded-2xl border border-white/10 bg-[#0b0f19] p-4">
            <div className="text-xs text-slate-400">Offered / Hired</div>
            <div className="mt-1 text-2xl font-extrabold text-emerald-300 tabular-nums">
              {overview.stats.selectedCandidates}
            </div>
          </div>

          <div className="rounded-2xl border border-white/10 bg-[#0b0f19] p-4">
            <div className="text-xs text-slate-400">Rejected</div>
            <div className="mt-1 text-2xl font-extrabold text-rose-300 tabular-nums">
              {overview.stats.rejectedCandidates}
            </div>
          </div>

          <div className="col-span-2 rounded-2xl border border-sky-500/25 bg-sky-500/[0.06] p-4 sm:col-span-1">
            <div className="text-xs text-sky-300">Talent Pool Entries</div>
            <div className="mt-1 text-2xl font-extrabold text-sky-400 tabular-nums">
              {overview.stats.talentPoolEntries}
            </div>
          </div>
        </section>

        {/* Workspace Navigation Tabs */}
        <div className="flex flex-wrap items-center gap-2 border-b border-white/10 pb-4">
          <button
            type="button"
            onClick={() => { setActiveTab("applications"); setAppPage(1); }}
            className={`inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-xs font-bold transition whitespace-nowrap shrink-0 ${
              activeTab === "applications"
                ? "bg-sky-500 text-slate-950"
                : "border border-white/10 bg-[#0b0f19] text-slate-300 hover:border-white/25"
            }`}
          >
            <Users className="h-4 w-4" />
            <span>Candidate Applications ({overview.stats.totalApplications})</span>
          </button>

          <button
            type="button"
            onClick={() => { setActiveTab("pipeline"); setAppPage(1); }}
            className={`inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-xs font-bold transition whitespace-nowrap shrink-0 ${
              activeTab === "pipeline"
                ? "bg-sky-500 text-slate-950"
                : "border border-white/10 bg-[#0b0f19] text-slate-300 hover:border-white/25"
            }`}
          >
            <Kanban className="h-4 w-4" />
            <span>10-Stage Kanban Pipeline</span>
          </button>

          {canManageJobsAndPhases && (
            <>
              <button
                type="button"
                onClick={() => setActiveTab("jobs")}
                className={`inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-xs font-bold transition whitespace-nowrap shrink-0 ${
                  activeTab === "jobs"
                    ? "bg-sky-500 text-slate-950"
                    : "border border-white/10 bg-[#0b0f19] text-slate-300 hover:border-white/25"
                }`}
              >
                <Briefcase className="h-4 w-4" />
                <span>Job Roles &amp; Vacancies ({overview.positions.length})</span>
              </button>

              <button
                type="button"
                onClick={() => setActiveTab("phases")}
                className={`inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-xs font-bold transition whitespace-nowrap shrink-0 ${
                  activeTab === "phases"
                    ? "bg-sky-500 text-slate-950"
                    : "border border-white/10 bg-[#0b0f19] text-slate-300 hover:border-white/25"
                }`}
              >
                <Layers className="h-4 w-4" />
                <span>3-Phase Proposed Plan (10 Vacancies)</span>
              </button>

              <button
                type="button"
                onClick={() => setActiveTab("team")}
                className={`inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-xs font-bold transition whitespace-nowrap shrink-0 ${
                  activeTab === "team"
                    ? "bg-sky-500 text-slate-950"
                    : "border border-white/10 bg-[#0b0f19] text-slate-300 hover:border-white/25"
                }`}
              >
                <UserCheck className="h-4 w-4" />
                <span>Team RBAC &amp; Audit Logs</span>
              </button>
            </>
          )}
        </div>

        {/* =========================================================
            TAB 1: CANDIDATE APPLICATIONS TABLE & FILTERS
        ========================================================= */}
        {activeTab === "applications" && (
          <section className="space-y-5">
            <div className="rounded-2xl border border-white/10 bg-[#0b0f19] p-5">
              <div className="grid gap-3 md:grid-cols-12">
                <div className="relative md:col-span-4">
                  <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                  <input
                    type="text"
                    value={appSearch}
                    onChange={(e) => { setAppSearch(e.target.value); setAppPage(1); }}
                    placeholder="Search name, email, Reference ID, skill..."
                    className="w-full rounded-xl border border-white/10 bg-[#050810] pl-10 pr-4 py-2 text-xs text-white placeholder:text-slate-500 focus:border-sky-400 focus:outline-none"
                  />
                </div>

                <div className="md:col-span-3">
                  <select
                    value={appDeptFilter}
                    onChange={(e) => { setAppDeptFilter(e.target.value); setAppPage(1); }}
                    className="w-full rounded-xl border border-white/10 bg-[#050810] px-3 py-2 text-xs text-white"
                  >
                    <option value="ALL">All Departments</option>
                    {overview.departments.map((d) => (
                      <option key={d.slug} value={d.slug}>
                        {d.code} — {d.name}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="md:col-span-3">
                  <select
                    value={appStatusFilter}
                    onChange={(e) => { setAppStatusFilter(e.target.value); setAppPage(1); }}
                    className="w-full rounded-xl border border-white/10 bg-[#050810] px-3 py-2 text-xs text-white"
                  >
                    <option value="ALL">All 10 Pipeline Stages</option>
                    {PIPELINE_STAGES.map((s) => (
                      <option key={s.id} value={s.id}>
                        {s.label}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="md:col-span-2 flex items-center justify-end">
                  <button
                    type="button"
                    onClick={() => { setShowArchived((v) => !v); setAppPage(1); }}
                    className={`inline-flex items-center gap-1.5 rounded-xl border px-3 py-2 text-xs font-semibold transition whitespace-nowrap shrink-0 ${
                      showArchived
                        ? "border-amber-500/40 bg-amber-500/15 text-amber-200"
                        : "border-white/10 bg-[#050810] text-slate-300"
                    }`}
                  >
                    <Archive className="h-3.5 w-3.5" />
                    <span>
                      {showArchived
                        ? `Archived (${overview.stats.archivedApplications})`
                        : "Active Only"}
                    </span>
                  </button>
                </div>
              </div>
            </div>

            {overview.applications.length === 0 ? (
              <div className="rounded-2xl border border-white/10 bg-[#0b0f19] p-12 text-center">
                <Users className="mx-auto h-10 w-10 text-slate-500" />
                <h3 className="mt-3 text-base font-bold text-white">
                  No Candidate Applications Match Current Filters
                </h3>
                <p className="mt-1 text-xs text-slate-400">
                  When candidates submit job or Talent Pool applications on{" "}
                  <code>/careers</code>, their profiles and private resumes
                  appear here immediately.
                </p>
              </div>
            ) : (
              <div className="overflow-x-auto rounded-2xl border border-white/10 bg-[#0b0f19]">
                <table className="w-full text-left text-xs">
                  <thead className="border-b border-white/10 bg-[#050810] text-[11px] uppercase tracking-wider text-slate-400">
                    <tr>
                      <th className="px-4 py-3.5">Reference ID</th>
                      <th className="px-4 py-3.5">Candidate</th>
                      <th className="px-4 py-3.5">Position &amp; Department</th>
                      <th className="px-4 py-3.5">Experience</th>
                      <th className="px-4 py-3.5">Pipeline Stage</th>
                      <th className="px-4 py-3.5">Submitted</th>
                      <th className="px-4 py-3.5 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-white/10">
                    {overview.applications.map((app) => {
                      const stageMeta = PIPELINE_STAGES.find(
                        (s) => s.id === app.pipelineStatus
                      );
                      return (
                        <tr
                          key={app.id}
                          className="transition hover:bg-white/[0.02]"
                        >
                          <td className="px-4 py-3.5 font-mono font-bold text-sky-400 tabular-nums whitespace-nowrap">
                            {app.referenceId}
                          </td>
                          <td className="px-4 py-3.5">
                            <div className="font-bold text-white">
                              {app.fullName}
                            </div>
                            <div className="text-slate-400">{app.email}</div>
                            <div className="text-[11px] text-slate-500">
                              {app.cityCountry}
                            </div>
                          </td>
                          <td className="px-4 py-3.5">
                            <div className="font-semibold text-slate-200">
                              {app.appliedPositionTitle}
                            </div>
                            <div className="text-[11px] text-slate-400">
                              {app.preferredDepartmentName}
                            </div>
                          </td>
                          <td className="px-4 py-3.5 text-slate-300">
                            <div>{app.experienceLevel}</div>
                            <div className="text-[11px] text-slate-400">
                              {app.preferredEmployment}
                            </div>
                          </td>
                          <td className="px-4 py-3.5">
                            <span className="inline-flex rounded-md border border-sky-500/30 bg-sky-500/10 px-2.5 py-1 text-[11px] font-semibold text-sky-300 whitespace-nowrap">
                              {stageMeta?.label || app.pipelineStatus}
                            </span>
                            {app.assignedLeadName && (
                              <div className="mt-1 text-[11px] text-slate-400">
                                Reviewer: {app.assignedLeadName}
                              </div>
                            )}
                          </td>
                          <td className="px-4 py-3.5 text-slate-400 tabular-nums whitespace-nowrap">
                            {new Date(app.createdAt).toLocaleDateString()}
                          </td>
                          <td className="px-4 py-3.5 text-right whitespace-nowrap">
                            <button
                              type="button"
                              onClick={() => openApplication(app.id)}
                              className="rounded-lg bg-sky-500/15 px-3 py-1.5 text-xs font-semibold text-sky-300 transition hover:bg-sky-500/25"
                            >
                              Inspect Profile
                            </button>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            )}
          </section>
        )}

        {/* =========================================================
            TAB 2: 10-STAGE KANBAN PIPELINE BOARD
        ========================================================= */}
        {activeTab === "pipeline" && (
          <section className="overflow-x-auto pb-4">
            <div className="flex gap-4 min-w-max">
              {PIPELINE_STAGES.map((stage) => {
                const stageApps = overview.applications.filter(
                  (a) => a.pipelineStatus === stage.id
                );
                return (
                  <div
                    key={stage.id}
                    className="w-72 shrink-0 rounded-2xl border border-white/10 bg-[#0b0f19] p-4 flex flex-col"
                  >
                    <div className="flex items-center justify-between border-b border-white/10 pb-3">
                      <h3 className="text-xs font-bold uppercase tracking-wider text-white">
                        {stage.label}
                      </h3>
                      <span className="rounded-md bg-white/10 px-2 py-0.5 font-mono text-xs font-bold text-sky-300 tabular-nums">
                        {stageApps.length}
                      </span>
                    </div>

                    <div className="mt-3 space-y-3 max-h-[540px] overflow-y-auto pr-1">
                      {stageApps.length === 0 ? (
                        <div className="py-8 text-center text-xs text-slate-500">
                          No candidates in this stage on this page
                        </div>
                      ) : (
                        stageApps.map((app) => (
                          <div
                            key={app.id}
                            className="rounded-xl border border-white/10 bg-[#050810] p-3.5 transition hover:border-sky-500/40"
                          >
                            <div className="flex items-center justify-between text-[11px] text-sky-400 font-mono tabular-nums">
                              <span>{app.referenceId}</span>
                              <span>
                                {new Date(app.createdAt).toLocaleDateString()}
                              </span>
                            </div>
                            <div className="mt-1.5 text-sm font-bold text-white">
                              {app.fullName}
                            </div>
                            <div className="text-xs text-slate-300">
                              {app.appliedPositionTitle}
                            </div>
                            <div className="mt-2 text-[11px] text-slate-400 line-clamp-1">
                              {app.technicalSkills}
                            </div>
                            <div className="mt-3 flex items-center justify-between border-t border-white/10 pt-2.5">
                              <button
                                type="button"
                                onClick={() => openApplication(app.id)}
                                className="text-xs font-semibold text-sky-400 hover:text-sky-300"
                              >
                                Open Profile →
                              </button>
                            </div>
                          </div>
                        ))
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </section>
        )}

        {(activeTab === "applications" || activeTab === "pipeline") && (
          <nav aria-label="Candidate pages" className="flex items-center justify-between gap-4 text-xs">
            <button type="button" disabled={loadingOverview || overview.page <= 1}
              onClick={() => setAppPage(overview.page - 1)} className="rounded-lg border border-white/15 px-3 py-2 disabled:opacity-40">
              Previous
            </button>
            <span aria-live="polite">Page {overview.page} of {overview.pageCount} · {overview.matchedApplications} candidates</span>
            <button type="button" disabled={loadingOverview || overview.page >= overview.pageCount}
              onClick={() => setAppPage(overview.page + 1)} className="rounded-lg border border-white/15 px-3 py-2 disabled:opacity-40">
              Next
            </button>
          </nav>
        )}

        {/* =========================================================
            TAB 3: JOB POSITIONS & 30 ROLES MANAGER
        ========================================================= */}
        {activeTab === "jobs" && canManageJobsAndPhases && (
          <section className="space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-white/10 bg-[#0b0f19] p-5">
              <div>
                <h2 className="text-lg font-bold text-white">
                  30 Studio Roles &amp; Vacancy Status Manager
                </h2>
                <p className="text-xs text-slate-400">
                  Switch any position between{" "}
                  <strong className="text-emerald-300">Actively Hiring</strong>,{" "}
                  <strong className="text-sky-300">Talent Pool</strong>, or{" "}
                  <strong className="text-slate-300">Closed</strong>, configure
                  approved vacancy counts, deadlines, and custom screening
                  questions.
                </p>
              </div>
              <button
                type="button"
                onClick={openCreateJobModal}
                className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-[#00a3ff] to-[#0047ff] px-4 py-2.5 text-xs font-bold text-white shadow-lg transition hover:opacity-95 whitespace-nowrap shrink-0"
              >
                <Plus className="h-4 w-4" />
                <span>Create New Position</span>
              </button>
            </div>

            <div className="overflow-x-auto rounded-2xl border border-white/10 bg-[#0b0f19]">
              <table className="w-full text-left text-xs">
                <thead className="border-b border-white/10 bg-[#050810] text-[11px] uppercase tracking-wider text-slate-400">
                  <tr>
                    <th className="px-4 py-3.5">#</th>
                    <th className="px-4 py-3.5">Role Title &amp; Slug</th>
                    <th className="px-4 py-3.5">Department</th>
                    <th className="px-4 py-3.5">Status</th>
                    <th className="px-4 py-3.5">Vacancies</th>
                    <th className="px-4 py-3.5">Proposed Plan</th>
                    <th className="px-4 py-3.5 text-right">Edit</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/10">
                  {overview.positions.map((pos) => (
                    <tr
                      key={pos.slug}
                      className="transition hover:bg-white/[0.02]"
                    >
                      <td className="px-4 py-3.5 font-mono text-slate-400 tabular-nums">
                        {String(pos.roleNumber).padStart(2, "0")}
                      </td>
                      <td className="px-4 py-3.5">
                        <div className="font-bold text-white">{pos.title}</div>
                        <div className="font-mono text-[11px] text-slate-500">
                          /careers/{pos.slug}
                        </div>
                      </td>
                      <td className="px-4 py-3.5 text-slate-300">
                        {pos.departmentCode} · {pos.departmentName}
                      </td>
                      <td className="px-4 py-3.5">
                        {pos.recruitmentStatus === "ACTIVELY_HIRING" ? (
                          <span className="rounded-md border border-emerald-500/35 bg-emerald-500/10 px-2.5 py-1 text-[11px] font-semibold text-emerald-300">
                            Actively Hiring
                          </span>
                        ) : pos.recruitmentStatus === "TALENT_POOL" ? (
                          <span className="rounded-md border border-sky-500/30 bg-sky-500/10 px-2.5 py-1 text-[11px] font-semibold text-sky-300">
                            Talent Pool
                          </span>
                        ) : (
                          <span className="rounded-md border border-white/15 bg-white/5 px-2.5 py-1 text-[11px] text-slate-400">
                            Closed
                          </span>
                        )}
                      </td>
                      <td className="px-4 py-3.5 font-mono font-bold text-white tabular-nums">
                        {pos.approvedVacancies}
                      </td>
                      <td className="px-4 py-3.5 text-slate-400">
                        {pos.proposedPhase ? (
                          <span className="rounded bg-white/5 px-2 py-0.5 text-[11px] text-slate-300 tabular-nums">
                            {pos.proposedPhase.replace("_", " ")} (
                            {pos.proposedVacancies})
                          </span>
                        ) : (
                          "—"
                        )}
                      </td>
                      <td className="px-4 py-3.5 text-right whitespace-nowrap">
                        <button
                          type="button"
                          onClick={() => openJobEditor(pos)}
                          className="inline-flex items-center gap-1 rounded-lg bg-sky-500/15 px-3 py-1.5 text-xs font-semibold text-sky-300 hover:bg-sky-500/25"
                        >
                          <Edit3 className="h-3.5 w-3.5" />
                          <span>Configure</span>
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
        )}

        {/* =========================================================
            TAB 4: 3-PHASE PROPOSED RECRUITMENT PLAN (10 VACANCIES)
        ========================================================= */}
        {activeTab === "phases" && canManageJobsAndPhases && (
          <section className="space-y-6">
            <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-sky-500/30 bg-[#0b0f19] p-6">
              <div>
                <div className="text-xs font-bold uppercase tracking-widest text-sky-400">
                  CONFIGURABLE HIRING ROADMAP
                </div>
                <h2 className="mt-1 text-xl font-extrabold text-white">
                  3-Phase Proposed Initial Recruitment Plan (10 Total Proposed
                  Vacancies)
                </h2>
                <p className="mt-1 max-w-3xl text-xs leading-relaxed text-slate-300">
                  By default, all 30 roles start in{" "}
                  <strong className="text-sky-300">Talent Pool</strong> mode so
                  no career category is misrepresented as an active vacancy.
                  Founder / Super Admin can approve and activate any recruitment
                  phase below to publish its vacancies live on{" "}
                  <code>/careers</code>.
                </p>
              </div>

              {overview.currentUser.role === "FOUNDER" && (
                <button
                  type="button"
                  disabled={busyAction}
                  onClick={handleResetAllToTalentPool}
                  className="rounded-xl border border-amber-500/35 bg-amber-500/10 px-4 py-2.5 text-xs font-bold text-amber-200 transition hover:bg-amber-500/20 whitespace-nowrap shrink-0"
                >
                  Reset All 30 Roles to Talent Pool (0 Vacancies)
                </button>
              )}
            </div>

            <div className="grid gap-6 lg:grid-cols-3">
              {overview.proposedPhases.map((phase) => {
                const phaseSlugs = phase.items.flatMap((i) => i.slugs);
                const phasePositions = overview.positions.filter((p) =>
                  phaseSlugs.includes(p.slug)
                );
                const isPhaseActive = phasePositions.every(
                  (p) =>
                    p.recruitmentStatus === "ACTIVELY_HIRING" &&
                    p.approvedVacancies > 0
                );

                return (
                  <div
                    key={phase.id}
                    className="flex flex-col justify-between rounded-2xl border border-white/10 bg-[#0b0f19] p-6"
                  >
                    <div>
                      <div className="flex items-center justify-between gap-2">
                        <span className="rounded-lg border border-sky-500/30 bg-sky-500/10 px-3 py-1 text-xs font-bold text-sky-300 tabular-nums">
                          {phase.totalVacancies} Proposed Vacancies
                        </span>
                        {isPhaseActive ? (
                          <span className="rounded-lg border border-emerald-500/35 bg-emerald-500/10 px-2.5 py-1 text-[11px] font-bold text-emerald-300">
                            Active on /careers
                          </span>
                        ) : (
                          <span className="rounded-lg border border-white/10 bg-white/5 px-2.5 py-1 text-[11px] text-slate-400">
                            Draft / Talent Pool
                          </span>
                        )}
                      </div>

                      <h3 className="mt-4 text-lg font-extrabold text-white">
                        {phase.title}
                      </h3>
                      <p className="mt-1 text-xs text-slate-400">
                        {phase.subtitle}
                      </p>

                      <ul className="mt-5 space-y-2.5 border-t border-white/10 pt-4">
                        {phase.items.map((item) => (
                          <li
                            key={item.label}
                            className="flex items-center justify-between rounded-xl border border-white/5 bg-[#050810] px-3.5 py-2.5 text-xs"
                          >
                            <span className="font-medium text-slate-200">
                              {item.label}
                            </span>
                            <span className="font-mono font-bold text-sky-400 tabular-nums">
                              {item.vacancies}{" "}
                              {item.vacancies === 1 ? "vacancy" : "vacancies"}
                            </span>
                          </li>
                        ))}
                      </ul>
                    </div>

                    {overview.currentUser.role === "FOUNDER" && (
                      <div className="mt-6 flex flex-wrap gap-2 border-t border-white/10 pt-4">
                        <button
                          type="button"
                          disabled={busyAction}
                          onClick={() =>
                            handleTogglePhase(phase.id, "ACTIVATE")
                          }
                          className="flex-1 rounded-xl bg-gradient-to-r from-[#00a3ff] to-[#0047ff] px-4 py-2.5 text-xs font-bold text-white shadow transition hover:opacity-95 disabled:opacity-50 whitespace-nowrap"
                        >
                          Activate Phase
                        </button>
                        <button
                          type="button"
                          disabled={busyAction}
                          onClick={() =>
                            handleTogglePhase(
                              phase.id,
                              "REVERT_TO_TALENT_POOL"
                            )
                          }
                          className="rounded-xl border border-white/15 bg-white/5 px-3.5 py-2.5 text-xs font-semibold text-slate-300 transition hover:bg-white/10 disabled:opacity-50 whitespace-nowrap"
                        >
                          Revert to Talent Pool
                        </button>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </section>
        )}

        {/* =========================================================
            TAB 5: TEAM RBAC & AUDIT LOGS
        ========================================================= */}
        {activeTab === "team" && canManageJobsAndPhases && (
          <section className="grid gap-8 lg:grid-cols-12">
            {/* Left: RBAC Team Accounts */}
            <div className="space-y-6 lg:col-span-5">
              <div className="rounded-2xl border border-white/10 bg-[#0b0f19] p-6">
                <h2 className="text-base font-bold text-white">
                  Role-Based Access Control (RBAC)
                </h2>
                <p className="mt-1 text-xs text-slate-400">
                  Manage Founder, HR Admin, and Department Lead reviewer
                  accounts. Department Leads only have access to applications
                  assigned to them or within their department.
                </p>

                {overview.currentUser.role === "FOUNDER" && (
                  <form
                    onSubmit={handleCreateAdminUser}
                    className="mt-5 space-y-3 border-t border-white/10 pt-4"
                  >
                    <div className="text-xs font-bold uppercase tracking-wider text-sky-400">
                      Add HR Admin or Department Lead
                    </div>
                    <input
                      type="text"
                      required
                      value={newAdminName}
                      onChange={(e) => setNewAdminName(e.target.value)}
                      placeholder="Reviewer Full Name"
                      className="w-full rounded-xl border border-white/10 bg-[#050810] px-3.5 py-2 text-xs text-white"
                    />
                    <input
                      type="email"
                      required
                      value={newAdminEmail}
                      onChange={(e) => setNewAdminEmail(e.target.value)}
                      placeholder="reviewer@udvranto.com"
                      className="w-full rounded-xl border border-white/10 bg-[#050810] px-3.5 py-2 text-xs text-white"
                    />
                    <input
                      type="password"
                      required
                      minLength={8}
                      value={newAdminPassword}
                      onChange={(e) => setNewAdminPassword(e.target.value)}
                      placeholder="Initial Password (min 8 chars)"
                      className="w-full rounded-xl border border-white/10 bg-[#050810] px-3.5 py-2 text-xs text-white"
                    />
                    <select
                      value={newAdminRole}
                      onChange={(e) =>
                        setNewAdminRole(e.target.value as AdminRole)
                      }
                      className="w-full rounded-xl border border-white/10 bg-[#050810] px-3.5 py-2 text-xs text-white"
                    >
                      <option value="HR_ADMIN">
                        HR_ADMIN (Manage postings, review all candidates)
                      </option>
                      <option value="DEPARTMENT_LEAD">
                        DEPARTMENT_LEAD (Department-scoped candidate review)
                      </option>
                      <option value="FOUNDER">
                        FOUNDER (Full system access)
                      </option>
                    </select>

                    {newAdminRole === "DEPARTMENT_LEAD" && (
                      <select
                        value={newAdminDeptSlug}
                        onChange={(e) => setNewAdminDeptSlug(e.target.value)}
                        className="w-full rounded-xl border border-white/10 bg-[#050810] px-3.5 py-2 text-xs text-white"
                      >
                        {overview.departments.map((d) => (
                          <option key={d.slug} value={d.slug}>
                            {d.code} — {d.name}
                          </option>
                        ))}
                      </select>
                    )}

                    <button
                      type="submit"
                      disabled={busyAction}
                      className="w-full rounded-xl bg-gradient-to-r from-[#00a3ff] to-[#0047ff] px-4 py-2.5 text-xs font-bold text-white shadow transition hover:opacity-95"
                    >
                      Create Reviewer Account
                    </button>
                  </form>
                )}

                <div className="mt-6 space-y-2.5 border-t border-white/10 pt-4">
                  <div className="text-xs font-bold uppercase tracking-wider text-slate-400">
                    Registered Admin Accounts ({overview.adminUsers.length})
                  </div>
                  {overview.adminUsers.map((u) => (
                    <div
                      key={u.id}
                      className="flex items-center justify-between rounded-xl border border-white/10 bg-[#050810] p-3 text-xs"
                    >
                      <div>
                        <div className="font-bold text-white">{u.name}</div>
                        <div className="text-slate-400">{u.email}</div>
                        <div className="mt-1 flex items-center gap-2">
                          <span className="rounded bg-sky-500/15 px-2 py-0.5 text-[10px] font-bold text-sky-300">
                            {u.role}
                          </span>
                          {u.departmentSlug && (
                            <span className="text-[10px] text-slate-400">
                              Dept: {u.departmentSlug}
                            </span>
                          )}
                        </div>
                      </div>
                      <span
                        className={`rounded px-2 py-0.5 text-[10px] font-bold ${
                          u.isActive
                            ? "bg-emerald-500/15 text-emerald-300"
                            : "bg-rose-500/15 text-rose-300"
                        }`}
                      >
                        {u.isActive ? "Active" : "Disabled"}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* Right: Security & Recruitment Audit Logs */}
            <div className="lg:col-span-7">
              <div className="rounded-2xl border border-white/10 bg-[#0b0f19] p-6">
                <h2 className="text-base font-bold text-white">
                  Recruitment Security &amp; Audit Trail
                </h2>
                <p className="mt-1 text-xs text-slate-400">
                  Every application submission, pipeline transition, phase
                  activation, private resume download, and CSV export is logged.
                </p>

                <div className="mt-5 max-h-[540px] space-y-2.5 overflow-y-auto pr-1">
                  {overview.auditLogs.length === 0 ? (
                    <div className="py-8 text-center text-xs text-slate-500">
                      No audit events logged yet.
                    </div>
                  ) : (
                    overview.auditLogs.map((log) => (
                      <div
                        key={log.id}
                        className="rounded-xl border border-white/5 bg-[#050810] p-3.5 text-xs"
                      >
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <span className="font-mono text-[11px] font-bold text-sky-400">
                            {log.action}
                          </span>
                          <span className="text-[11px] text-slate-500 tabular-nums">
                            {new Date(log.createdAt).toLocaleString()}
                          </span>
                        </div>
                        <div className="mt-1 text-slate-200">{log.summary}</div>
                        <div className="mt-1 text-[11px] text-slate-500">
                          Actor: {log.actorName} ({log.actorRole} ·{" "}
                          {log.actorEmail})
                        </div>
                      </div>
                    ))
                  )}
                </div>
              </div>
            </div>
          </section>
        )}
      </main>

      {/* =========================================================
          CANDIDATE PROFILE INSPECTOR DRAWER
      ========================================================= */}
      {selectedAppId && !selectedApplication && (
        <p role="status" className="fixed bottom-6 left-6 rounded-lg border border-white/15 bg-[#0b0f19] px-4 py-3 text-sm">
          Loading candidate profile…
        </p>
      )}
      {selectedApplication && (
        <div
          className="fixed inset-0 z-50 flex justify-end bg-black/75 backdrop-blur-sm"
          role="dialog"
          aria-modal="true"
        >
          <div className="flex h-full w-full max-w-3xl flex-col border-l border-white/15 bg-[#0b0f19] text-slate-100 shadow-2xl">
            {/* Drawer Header */}
            <div className="flex items-start justify-between gap-4 border-b border-white/10 bg-[#050810] px-6 py-5">
              <div>
                <div className="flex items-center gap-2">
                  <span className="font-mono text-xs font-bold text-sky-400 tabular-nums">
                    {selectedApplication.referenceId}
                  </span>
                  <span className="rounded-md border border-sky-500/30 bg-sky-500/10 px-2.5 py-0.5 text-[11px] font-semibold text-sky-300">
                    {selectedApplication.pipelineStatus}
                  </span>
                </div>
                <h2 className="mt-1 text-xl font-extrabold text-white">
                  {selectedApplication.fullName}
                </h2>
                <p className="text-xs text-slate-400">
                  {selectedApplication.appliedPositionTitle} ·{" "}
                  {selectedApplication.preferredDepartmentName}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setSelectedAppId(null)}
                className="rounded-lg border border-white/10 bg-white/5 p-2 text-slate-400 hover:text-white"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            {/* Drawer Body */}
            <div className="flex-1 overflow-y-auto px-6 py-6 space-y-6">
              {/* 1. Candidate Summary & Private Resume Download */}
              <div className="rounded-2xl border border-white/10 bg-[#050810] p-5 space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <div className="text-xs font-bold uppercase tracking-wider text-sky-400">
                      Applicant Contact &amp; Profile
                    </div>
                    <div className="mt-1 text-xs text-slate-300">
                      Email: <strong>{selectedApplication.email}</strong> ·
                      Phone:{" "}
                      <strong>
                        {selectedApplication.phoneWithCountryCode}
                      </strong>{" "}
                      · Location:{" "}
                      <strong>{selectedApplication.cityCountry}</strong>
                    </div>
                  </div>

                  {selectedApplication.documents.map((doc) => (
                    <button
                      key={doc.id}
                      type="button"
                      onClick={() =>
                        handleDownloadResume(
                          doc.id,
                          `${selectedApplication.referenceId}-${doc.originalFileName}`
                        )
                      }
                      className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-[#00a3ff] to-[#0047ff] px-4 py-2.5 text-xs font-bold text-white shadow transition hover:opacity-95 whitespace-nowrap shrink-0"
                    >
                      <FileText className="h-4 w-4" />
                      <span>Download Private CV ({doc.originalFileName})</span>
                    </button>
                  ))}
                </div>

                <div className="grid gap-3 border-t border-white/10 pt-4 text-xs sm:grid-cols-3">
                  <div>
                    <span className="text-slate-400">Experience:</span>{" "}
                    <strong className="text-white">
                      {selectedApplication.experienceLevel}
                    </strong>
                  </div>
                  <div>
                    <span className="text-slate-400">Employment Type:</span>{" "}
                    <strong className="text-white">
                      {selectedApplication.preferredEmployment}
                    </strong>
                  </div>
                  <div>
                    <span className="text-slate-400">Availability:</span>{" "}
                    <strong className="text-white">
                      {selectedApplication.availability}
                    </strong>
                  </div>
                  <div>
                    <span className="text-slate-400">Weekly Hours:</span>{" "}
                    <strong className="text-white">
                      {selectedApplication.weeklyHoursCommitment}
                    </strong>
                  </div>
                  <div>
                    <span className="text-slate-400">Current Status:</span>{" "}
                    <strong className="text-white">
                      {selectedApplication.currentStatus}
                    </strong>
                  </div>
                  {selectedApplication.education && (
                    <div>
                      <span className="text-slate-400">Education:</span>{" "}
                      <strong className="text-white">
                        {selectedApplication.education}
                      </strong>
                    </div>
                  )}
                </div>

                <div className="border-t border-white/10 pt-3 text-xs">
                  <div className="text-slate-400">Core Technical Skills:</div>
                  <div className="mt-1 font-medium text-slate-200">
                    {selectedApplication.technicalSkills}
                  </div>
                </div>

                {/* External Links */}
                <div className="flex flex-wrap gap-3 border-t border-white/10 pt-3 text-xs">
                  {selectedApplication.githubUrl && (
                    <a
                      href={selectedApplication.githubUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 text-sky-400 hover:underline"
                    >
                      <span>GitHub Profile</span>
                      <ExternalLink className="h-3 w-3" />
                    </a>
                  )}
                  {selectedApplication.linkedinUrl && (
                    <a
                      href={selectedApplication.linkedinUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 text-sky-400 hover:underline"
                    >
                      <span>LinkedIn Profile</span>
                      <ExternalLink className="h-3 w-3" />
                    </a>
                  )}
                  {selectedApplication.portfolioUrl && (
                    <a
                      href={selectedApplication.portfolioUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 text-sky-400 hover:underline"
                    >
                      <span>Portfolio Website</span>
                      <ExternalLink className="h-3 w-3" />
                    </a>
                  )}
                </div>
              </div>

              {/* 2. Screening Answers & Cover Letter */}
              <div className="rounded-2xl border border-white/10 bg-[#050810] p-5 space-y-4">
                <h3 className="text-xs font-bold uppercase tracking-wider text-sky-400">
                  Screening Question Responses &amp; Cover Letter
                </h3>
                <div className="space-y-3">
                  {selectedApplication.screeningAnswers.map((ans) => (
                    <div
                      key={ans.id}
                      className="rounded-xl border border-white/5 bg-[#0b0f19] p-3.5 text-xs"
                    >
                      <div className="font-semibold text-slate-300">
                        {ans.questionText}
                      </div>
                      <div className="mt-1.5 whitespace-pre-line text-slate-200 leading-relaxed">
                        {ans.answerText}
                      </div>
                    </div>
                  ))}
                </div>

                <div className="rounded-xl border border-white/5 bg-[#0b0f19] p-3.5 text-xs">
                  <div className="font-semibold text-slate-300">
                    Cover Letter / Statement of Interest
                  </div>
                  <div className="mt-1.5 whitespace-pre-line text-slate-200 leading-relaxed">
                    {selectedApplication.coverLetter}
                  </div>
                </div>
              </div>

              {/* 3. Pipeline Stage Transition & Department Lead Assignment */}
              <div className="grid gap-4 sm:grid-cols-2">
                <div className="rounded-2xl border border-white/10 bg-[#050810] p-5 space-y-3">
                  <div className="text-xs font-bold uppercase tracking-wider text-sky-400">
                    Update Pipeline Stage
                  </div>
                  <select
                    value={selectedApplication.pipelineStatus}
                    onChange={(e) =>
                      performApplicationAction(
                        {
                          action: "update_status",
                          applicationId: selectedApplication.id,
                          pipelineStatus: e.target.value,
                          reason: statusReason,
                          notifyCandidate: notifyCandidateOnStatus,
                        },
                        `Updated candidate stage to ${e.target.value}.`
                      )
                    }
                    disabled={busyAction}
                    className="w-full rounded-xl border border-white/10 bg-[#0b0f19] px-3.5 py-2.5 text-xs text-white"
                  >
                    {PIPELINE_STAGES.map((s) => (
                      <option key={s.id} value={s.id}>
                        {s.label}
                      </option>
                    ))}
                  </select>
                  <input
                    type="text"
                    value={statusReason}
                    onChange={(e) => setStatusReason(e.target.value)}
                    placeholder="Optional transition note / reason..."
                    className="w-full rounded-xl border border-white/10 bg-[#0b0f19] px-3 py-2 text-xs text-white"
                  />
                  <label className="flex items-center gap-2 text-xs text-slate-300 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={notifyCandidateOnStatus}
                      onChange={(e) =>
                        setNotifyCandidateOnStatus(e.target.checked)
                      }
                      className="rounded border-white/20 bg-[#0b0f19]"
                    />
                    <span>Send email update to candidate (if Resend configured)</span>
                  </label>
                </div>

                {canManageJobsAndPhases && (
                  <div className="rounded-2xl border border-white/10 bg-[#050810] p-5 space-y-3">
                    <div className="text-xs font-bold uppercase tracking-wider text-sky-400">
                      Assign Department Lead Reviewer
                    </div>
                    <select
                      value={selectedApplication.assignedLeadId || ""}
                      onChange={(e) =>
                        performApplicationAction(
                          {
                            action: "assign_lead",
                            applicationId: selectedApplication.id,
                            leadId: e.target.value || null,
                          },
                          "Updated assigned reviewer."
                        )
                      }
                      disabled={busyAction}
                      className="w-full rounded-xl border border-white/10 bg-[#0b0f19] px-3.5 py-2.5 text-xs text-white"
                    >
                      <option value="">Unassigned</option>
                      {overview.adminUsers.map((u) => (
                        <option key={u.id} value={u.id}>
                          {u.name} ({u.role})
                        </option>
                      ))}
                    </select>

                    <div className="flex flex-wrap gap-2 pt-2">
                      <button
                        type="button"
                        disabled={busyAction}
                        onClick={() =>
                          performApplicationAction(
                            {
                              action: "toggle_archive",
                              applicationId: selectedApplication.id,
                            },
                            selectedApplication.isArchived
                              ? "Restored application."
                              : "Archived application."
                          )
                        }
                        className="inline-flex items-center gap-1.5 rounded-xl border border-white/15 bg-white/5 px-3 py-2 text-xs font-semibold text-slate-300 hover:bg-white/10"
                      >
                        <Archive className="h-3.5 w-3.5" />
                        <span>
                          {selectedApplication.isArchived
                            ? "Restore from Archive"
                            : "Archive Record"}
                        </span>
                      </button>

                      {overview.currentUser.role === "FOUNDER" && (
                        <button
                          type="button"
                          disabled={busyAction}
                          onClick={() => {
                            performApplicationAction(
                              {
                                action: "delete_permanently",
                                applicationId: selectedApplication.id,
                              },
                              "Permanently purged applicant record and private resume."
                            );
                            setSelectedAppId(null);
                          }}
                          className="inline-flex items-center gap-1.5 rounded-xl border border-rose-500/35 bg-rose-500/10 px-3 py-2 text-xs font-semibold text-rose-300 hover:bg-rose-500/20"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                          <span>Purge Record</span>
                        </button>
                      )}
                    </div>
                  </div>
                )}
              </div>

              {/* 4. Log Technical Assessment & Schedule Interview */}
              <div className="grid gap-4 sm:grid-cols-2">
                {/* Technical Assessment */}
                <div className="rounded-2xl border border-white/10 bg-[#050810] p-5 space-y-3">
                  <div className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-sky-400">
                    <ClipboardCheck className="h-4 w-4" />
                    <span>Log Technical Assessment</span>
                  </div>
                  <input
                    type="text"
                    value={assessTitle}
                    onChange={(e) => setAssessTitle(e.target.value)}
                    placeholder="Assessment Task Title"
                    className="w-full rounded-xl border border-white/10 bg-[#0b0f19] px-3 py-2 text-xs text-white"
                  />
                  <div className="grid grid-cols-2 gap-2">
                    <input
                      type="text"
                      value={assessScore}
                      onChange={(e) => setAssessScore(e.target.value)}
                      placeholder="Score (e.g. 92/100)"
                      className="rounded-xl border border-white/10 bg-[#0b0f19] px-3 py-2 text-xs text-white"
                    />
                    <select
                      value={assessOutcome}
                      onChange={(e) =>
                        setAssessOutcome(
                          e.target.value as
                            | "PENDING"
                            | "PASSED"
                            | "NEEDS_REVIEW"
                            | "FAILED"
                        )
                      }
                      className="rounded-xl border border-white/10 bg-[#0b0f19] px-3 py-2 text-xs text-white"
                    >
                      <option value="PASSED">PASSED</option>
                      <option value="NEEDS_REVIEW">NEEDS REVIEW</option>
                      <option value="PENDING">PENDING</option>
                      <option value="FAILED">FAILED</option>
                    </select>
                  </div>
                  <input
                    type="text"
                    value={assessUrl}
                    onChange={(e) => setAssessUrl(e.target.value)}
                    placeholder="Submission Repo / Link (Optional)"
                    className="w-full rounded-xl border border-white/10 bg-[#0b0f19] px-3 py-2 text-xs text-white"
                  />
                  <textarea
                    rows={2}
                    value={assessFeedback}
                    onChange={(e) => setAssessFeedback(e.target.value)}
                    placeholder="Technical reviewer evaluation notes..."
                    className="w-full rounded-xl border border-white/10 bg-[#0b0f19] px-3 py-2 text-xs text-white"
                  />
                  <button
                    type="button"
                    disabled={
                      busyAction || !assessTitle.trim() || !assessFeedback.trim()
                    }
                    onClick={() => {
                      performApplicationAction(
                        {
                          action: "add_assessment",
                          applicationId: selectedApplication.id,
                          title: assessTitle,
                          score: assessScore,
                          outcome: assessOutcome,
                          submissionUrl: assessUrl,
                          feedbackNotes: assessFeedback,
                        },
                        "Logged technical assessment."
                      );
                      setAssessTitle("");
                      setAssessScore("");
                      setAssessUrl("");
                      setAssessFeedback("");
                    }}
                    className="w-full rounded-xl bg-sky-500/20 px-3 py-2 text-xs font-bold text-sky-300 hover:bg-sky-500/30 disabled:opacity-50"
                  >
                    Save Technical Assessment
                  </button>
                </div>

                {/* Schedule Interview */}
                <div className="rounded-2xl border border-white/10 bg-[#050810] p-5 space-y-3">
                  <div className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-sky-400">
                    <Calendar className="h-4 w-4" />
                    <span>Schedule Interview</span>
                  </div>
                  <select
                    value={intStage}
                    onChange={(e) =>
                      setIntStage(
                        e.target.value as
                          | "HR_SCREENING"
                          | "DEPARTMENT_LEAD_INTERVIEW"
                          | "FOUNDER_REVIEW"
                      )
                    }
                    className="w-full rounded-xl border border-white/10 bg-[#0b0f19] px-3 py-2 text-xs text-white"
                  >
                    <option value="HR_SCREENING">HR Screening</option>
                    <option value="DEPARTMENT_LEAD_INTERVIEW">
                      Department Lead Interview
                    </option>
                    <option value="FOUNDER_REVIEW">Founder Review</option>
                  </select>
                  <div className="grid grid-cols-2 gap-2">
                    <label className="text-xs text-slate-300">
                      Date and time (your local time)
                      <input
                        type="datetime-local"
                        value={intDateTime}
                        onChange={(e) => setIntDateTime(e.target.value)}
                        className="mt-1 block w-full rounded-xl border border-white/10 bg-[#0b0f19] px-3 py-2 text-xs text-white"
                      />
                    </label>
                    <label className="text-xs text-slate-300">
                      Duration (15–240 minutes)
                      <input
                        type="number"
                        min={15}
                        max={240}
                        step={1}
                        value={intDuration}
                        onChange={(e) => setIntDuration(e.target.value)}
                        className="mt-1 block w-full rounded-xl border border-white/10 bg-[#0b0f19] px-3 py-2 text-xs text-white"
                      />
                    </label>
                  </div>
                  <input
                    type="text"
                    value={intMeetingLink}
                    onChange={(e) => setIntMeetingLink(e.target.value)}
                    placeholder="Google Meet / Zoom Link"
                    className="w-full rounded-xl border border-white/10 bg-[#0b0f19] px-3 py-2 text-xs text-white"
                  />
                  <input
                    type="text"
                    value={intInterviewer}
                    onChange={(e) => setIntInterviewer(e.target.value)}
                    placeholder="Interviewer Name"
                    className="w-full rounded-xl border border-white/10 bg-[#0b0f19] px-3 py-2 text-xs text-white"
                  />
                  <label className="flex items-center gap-2 text-xs text-slate-300 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={intSendEmail}
                      onChange={(e) => setIntSendEmail(e.target.checked)}
                      className="rounded border-white/20 bg-[#0b0f19]"
                    />
                    <span>Send interview invite email to candidate</span>
                  </label>
                  <button
                    type="button"
                    disabled={busyAction || !intDateTime}
                    onClick={async () => {
                      const saved = await performApplicationAction(
                        {
                          action: "schedule_interview",
                          applicationId: selectedApplication.id,
                          stage: intStage,
                          scheduledAt: new Date(intDateTime).toISOString(),
                          durationMinutes: Number(intDuration || 45),
                          meetingLink: intMeetingLink,
                          interviewerName:
                            intInterviewer || overview.currentUser.name,
                          summaryNotes: intNotes,
                          sendInvitationEmail: intSendEmail,
                        },
                        "Scheduled candidate interview."
                      );
                      if (saved) {
                        setIntDateTime("");
                        setIntMeetingLink("");
                        setIntNotes("");
                      }
                    }}
                    className="w-full rounded-xl bg-sky-500/20 px-3 py-2 text-xs font-bold text-sky-300 hover:bg-sky-500/30 disabled:opacity-50"
                  >
                    Schedule Interview
                  </button>
                </div>
              </div>

              {bannerNotice && (
                <p role="status" className={bannerNotice.type === "error" ? "text-sm text-rose-300" : "text-sm text-emerald-300"}>
                  {bannerNotice.text}
                </p>
              )}

              {/* 5. Internal HR Notes & Timeline */}
              <div className="rounded-2xl border border-white/10 bg-[#050810] p-5 space-y-4">
                <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-sky-400">
                  <MessageSquarePlus className="h-4 w-4" />
                  <span>Internal HR &amp; Reviewer Notes</span>
                </div>
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={newHrNote}
                    onChange={(e) => setNewHrNote(e.target.value)}
                    placeholder="Add an internal evaluation note..."
                    className="flex-1 rounded-xl border border-white/10 bg-[#0b0f19] px-3.5 py-2 text-xs text-white"
                  />
                  <button
                    type="button"
                    disabled={busyAction || !newHrNote.trim()}
                    onClick={() => {
                      performApplicationAction(
                        {
                          action: "add_note",
                          applicationId: selectedApplication.id,
                          content: newHrNote,
                        },
                        "Added internal HR note."
                      );
                      setNewHrNote("");
                    }}
                    className="rounded-xl bg-sky-500 px-4 py-2 text-xs font-bold text-slate-950 disabled:opacity-50"
                  >
                    Add Note
                  </button>
                </div>

                {selectedApplication.hrNotes.length > 0 && (
                  <div className="space-y-2">
                    {selectedApplication.hrNotes.map((note) => (
                      <div
                        key={note.id}
                        className="rounded-xl border border-white/5 bg-[#0b0f19] p-3 text-xs"
                      >
                        <div className="flex justify-between text-[11px] text-slate-400">
                          <span>
                            {note.authorName} ({note.authorRole})
                          </span>
                          <span>
                            {new Date(note.createdAt).toLocaleString()}
                          </span>
                        </div>
                        <div className="mt-1 text-slate-200">{note.content}</div>
                      </div>
                    ))}
                  </div>
                )}

                {selectedApplication.assessments.length > 0 && (
                  <div className="space-y-2 border-t border-white/10 pt-3">
                    <div className="text-xs font-bold text-slate-300">
                      Logged Technical Assessments
                    </div>
                    {selectedApplication.assessments.map((a) => (
                      <div
                        key={a.id}
                        className="rounded-xl border border-white/5 bg-[#0b0f19] p-3 text-xs"
                      >
                        <div className="flex justify-between font-bold text-white">
                          <span>{a.title}</span>
                          <span className="text-sky-400">
                            {a.outcome} {a.score ? `(${a.score})` : ""}
                          </span>
                        </div>
                        <div className="mt-1 text-slate-300">
                          {a.feedbackNotes}
                        </div>
                      </div>
                    ))}
                  </div>
                )}

                {selectedApplication.interviews.length > 0 && (
                  <div className="space-y-2 border-t border-white/10 pt-3">
                    <div className="text-xs font-bold text-slate-300">
                      Scheduled Interviews
                    </div>
                    {selectedApplication.interviews.map((iv) => (
                      <div
                        key={iv.id}
                        className="rounded-xl border border-white/5 bg-[#0b0f19] p-3 text-xs"
                      >
                        <div className="flex justify-between font-bold text-white">
                          <span>{iv.stage}</span>
                          <span className="text-sky-400 tabular-nums">
                            {new Date(iv.scheduledAt).toLocaleString()} (
                            {iv.durationMinutes}m)
                          </span>
                        </div>
                        <div className="mt-1 text-slate-400">
                          Interviewer: {iv.interviewerName}{" "}
                          {iv.meetingLink ? `· ${iv.meetingLink}` : ""}
                        </div>
                        {iv.status === "SCHEDULED" && (
                          <button
                            type="button"
                            disabled={busyAction}
                            onClick={() => performApplicationAction({
                              action: "send_interview_invite",
                              applicationId: selectedApplication.id,
                              interviewId: iv.id,
                            }, "Interview invitation sent.")}
                            className="mt-2 rounded border border-sky-500/35 px-2 py-1 text-sky-300 disabled:opacity-50"
                          >
                            Send invitation
                          </button>
                        )}
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* =========================================================
          JOB EDITOR / CREATOR MODAL
      ========================================================= */}
      {(editingJob || creatingNewJob) && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-sm overflow-y-auto"
          role="dialog"
          aria-modal="true"
        >
          <div className="my-8 w-full max-w-2xl rounded-2xl border border-white/15 bg-[#0b0f19] text-slate-100 shadow-2xl overflow-hidden">
            <div className="flex items-center justify-between border-b border-white/10 bg-[#050810] px-6 py-4">
              <h3 className="text-base font-extrabold text-white">
                {creatingNewJob
                  ? "Create New Career Position"
                  : `Configure Position: ${editingJob?.title}`}
              </h3>
              <button
                type="button"
                onClick={() => {
                  setEditingJob(null);
                  setCreatingNewJob(false);
                }}
                className="text-slate-400 hover:text-white"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <form
              onSubmit={handleSaveJob}
              className="max-h-[78vh] overflow-y-auto px-6 py-5 space-y-4 text-xs"
            >
              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="block font-medium text-slate-300">
                    Position Title *
                  </label>
                  <input
                    type="text"
                    required
                    value={jobFormTitle}
                    onChange={(e) => setJobFormTitle(e.target.value)}
                    className="mt-1 w-full rounded-xl border border-white/10 bg-[#050810] px-3 py-2 text-white"
                  />
                </div>

                <div>
                  <label className="block font-medium text-slate-300">
                    Department *
                  </label>
                  <select
                    value={jobFormDeptSlug}
                    onChange={(e) => setJobFormDeptSlug(e.target.value)}
                    disabled={!creatingNewJob}
                    className="mt-1 w-full rounded-xl border border-white/10 bg-[#050810] px-3 py-2 text-white disabled:opacity-60"
                  >
                    {overview.departments.map((d) => (
                      <option key={d.slug} value={d.slug}>
                        {d.code} — {d.name}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block font-medium text-slate-300">
                    Recruitment Status *
                  </label>
                  <select
                    value={jobFormStatus}
                    onChange={(e) => {
                      const next = e.target.value as RecruitmentStatus;
                      setJobFormStatus(next);
                      if (next === "ACTIVELY_HIRING" && jobFormVacancies < 1) {
                        setJobFormVacancies(1);
                      } else if (next !== "ACTIVELY_HIRING") {
                        setJobFormVacancies(0);
                      }
                    }}
                    className="mt-1 w-full rounded-xl border border-white/10 bg-[#050810] px-3 py-2 text-white"
                  >
                    <option value="TALENT_POOL">
                      Talent Pool (0 Active Vacancies)
                    </option>
                    <option value="ACTIVELY_HIRING">
                      Actively Hiring (Approved Vacancy)
                    </option>
                    <option value="CLOSED">Closed</option>
                  </select>
                </div>

                <div>
                  <label className="block font-medium text-slate-300">
                    Approved Vacancies Count
                  </label>
                  <input
                    type="number"
                    min={jobFormStatus === "ACTIVELY_HIRING" ? 1 : 0}
                    max={50}
                    disabled={jobFormStatus !== "ACTIVELY_HIRING"}
                    value={jobFormVacancies}
                    onChange={(e) =>
                      setJobFormVacancies(Number(e.target.value))
                    }
                    className="mt-1 w-full rounded-xl border border-white/10 bg-[#050810] px-3 py-2 text-white disabled:opacity-50"
                  />
                </div>

                <div>
                  <label className="block font-medium text-slate-300">
                    Employment Type (Optional)
                  </label>
                  <input
                    type="text"
                    value={jobFormEmploymentType}
                    onChange={(e) => setJobFormEmploymentType(e.target.value)}
                    placeholder="e.g. Full-Time / Part-Time / Internship"
                    className="mt-1 w-full rounded-xl border border-white/10 bg-[#050810] px-3 py-2 text-white"
                  />
                </div>

                <div>
                  <label className="block font-medium text-slate-300">
                    Experience Level (Optional)
                  </label>
                  <input
                    type="text"
                    value={jobFormExperienceLevel}
                    onChange={(e) => setJobFormExperienceLevel(e.target.value)}
                    placeholder="e.g. Entry-Level / Mid-Level / Senior"
                    className="mt-1 w-full rounded-xl border border-white/10 bg-[#050810] px-3 py-2 text-white"
                  />
                </div>

                <div>
                  <label className="block font-medium text-slate-300">
                    Work Arrangement (Optional)
                  </label>
                  <input
                    type="text"
                    value={jobFormWorkArrangement}
                    onChange={(e) => setJobFormWorkArrangement(e.target.value)}
                    placeholder="e.g. Remote / Hybrid / On-Site"
                    className="mt-1 w-full rounded-xl border border-white/10 bg-[#050810] px-3 py-2 text-white"
                  />
                </div>

                <div>
                  <label className="block font-medium text-slate-300">
                    Application Deadline (Dhaka time, optional)
                  </label>
                  <input
                    type="date"
                    value={jobFormDeadline}
                    onChange={(e) => setJobFormDeadline(e.target.value)}
                    className="mt-1 w-full rounded-xl border border-white/10 bg-[#050810] px-3 py-2 text-white"
                  />
                </div>
              </div>

              <div>
                <label className="block font-medium text-slate-300">
                  Short Description (Job Card Summary) *
                </label>
                <textarea
                  rows={2}
                  required
                  value={jobFormShortDesc}
                  onChange={(e) => setJobFormShortDesc(e.target.value)}
                  className="mt-1 w-full rounded-xl border border-white/10 bg-[#050810] px-3 py-2 text-white"
                />
              </div>

              <div>
                <label className="block font-medium text-slate-300">
                  Full Role Overview *
                </label>
                <textarea
                  rows={3}
                  required
                  value={jobFormOverview}
                  onChange={(e) => setJobFormOverview(e.target.value)}
                  className="mt-1 w-full rounded-xl border border-white/10 bg-[#050810] px-3 py-2 text-white"
                />
              </div>

              <div>
                <label className="block font-medium text-slate-300">
                  Key Responsibilities (One per line)
                </label>
                <textarea
                  rows={4}
                  value={jobFormResponsibilities}
                  onChange={(e) => setJobFormResponsibilities(e.target.value)}
                  className="mt-1 w-full rounded-xl border border-white/10 bg-[#050810] px-3 py-2 text-white"
                />
              </div>

              <div>
                <label className="block font-medium text-slate-300">
                  Required Technical Skills (One per line)
                </label>
                <textarea
                  rows={3}
                  value={jobFormTechnicalSkills}
                  onChange={(e) => setJobFormTechnicalSkills(e.target.value)}
                  className="mt-1 w-full rounded-xl border border-white/10 bg-[#050810] px-3 py-2 text-white"
                />
              </div>

              <div>
                <label className="block font-medium text-slate-300">
                  Preferred Qualifications (One per line)
                </label>
                <textarea
                  rows={3}
                  value={jobFormQualifications}
                  onChange={(e) => setJobFormQualifications(e.target.value)}
                  className="mt-1 w-full rounded-xl border border-white/10 bg-[#050810] px-3 py-2 text-white"
                />
              </div>

              <div>
                <label className="block font-medium text-slate-300">
                  Tools &amp; Technologies (Comma-separated)
                </label>
                <input
                  type="text"
                  value={jobFormTools}
                  onChange={(e) => setJobFormTools(e.target.value)}
                  className="mt-1 w-full rounded-xl border border-white/10 bg-[#050810] px-3 py-2 text-white"
                />
              </div>

              <div>
                <label className="block font-medium text-slate-300">
                  Custom Role-Specific Screening Questions (One per line,
                  Optional)
                </label>
                <textarea
                  rows={2}
                  value={jobFormCustomQuestions}
                  onChange={(e) => setJobFormCustomQuestions(e.target.value)}
                  placeholder="Optional custom questions appended to the 4 default screening questions..."
                  className="mt-1 w-full rounded-xl border border-white/10 bg-[#050810] px-3 py-2 text-white"
                />
              </div>

              <label className="flex items-center gap-2 text-slate-300 cursor-pointer">
                <input
                  type="checkbox"
                  checked={jobFormPublished}
                  onChange={(e) => setJobFormPublished(e.target.checked)}
                  className="rounded border-white/20 bg-[#050810]"
                />
                <span>Published on public /careers page</span>
              </label>

              <div className="flex justify-end gap-3 border-t border-white/10 pt-4">
                <button
                  type="button"
                  onClick={() => {
                    setEditingJob(null);
                    setCreatingNewJob(false);
                  }}
                  className="rounded-xl border border-white/15 bg-white/5 px-4 py-2 font-semibold text-slate-300"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={busyAction}
                  className="rounded-xl bg-gradient-to-r from-[#00a3ff] to-[#0047ff] px-5 py-2 font-bold text-white shadow"
                >
                  {creatingNewJob ? "Create Position" : "Save Changes"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
