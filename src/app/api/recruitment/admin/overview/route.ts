import { NextResponse } from "next/server";

import { PROPOSED_RECRUITMENT_PHASES } from "@/data/careers-seed";
import {
  calculateActiveVacanciesCount,
  canAccessApplication,
  readRecruitmentDb,
  verifyAdminSessionFromRequest,
} from "@/lib/recruitment-store";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  const session = await verifyAdminSessionFromRequest(request);
  if (!session) {
    return NextResponse.json(
      { ok: false, error: "Unauthorized. Please sign in to Recruitment Admin." },
      { status: 401 }
    );
  }

  const db = await readRecruitmentDb();

  const visibleApplications = db.applications.filter((application) => canAccessApplication(session, application));
  const params = new URL(request.url).searchParams;
  const search = (params.get("q") ?? "").trim().toLowerCase().slice(0, 160);
  const department = params.get("department");
  const status = params.get("status");
  const archived = params.get("archived") === "true";
  const pageSize = 25;
  const matches = visibleApplications.filter((app) =>
    app.isArchived === archived &&
    (!department || app.preferredDepartmentSlug === department) &&
    (!status || app.pipelineStatus === status) &&
    (!search || [
      app.referenceId, app.fullName, app.email, app.phoneWithCountryCode,
      app.appliedPositionTitle, app.preferredDepartmentName, app.technicalSkills, app.cityCountry,
    ].join(" ").toLowerCase().includes(search)),
  );
  const pageCount = Math.max(1, Math.ceil(matches.length / pageSize));
  const requestedPage = Number(params.get("page"));
  const page = Number.isSafeInteger(requestedPage) ? Math.min(pageCount, Math.max(1, requestedPage)) : 1;
  const applications = matches.slice((page - 1) * pageSize, page * pageSize).map((app) => ({
    id: app.id,
    referenceId: app.referenceId,
    fullName: app.fullName,
    email: app.email,
    cityCountry: app.cityCountry,
    appliedPositionTitle: app.appliedPositionTitle,
    preferredDepartmentName: app.preferredDepartmentName,
    experienceLevel: app.experienceLevel,
    preferredEmployment: app.preferredEmployment,
    pipelineStatus: app.pipelineStatus,
    assignedLeadName: app.assignedLeadName,
    createdAt: app.createdAt,
    technicalSkills: app.technicalSkills.slice(0, 180),
  }));

  const activeApps = visibleApplications.filter((a) => !a.isArchived);

  const activeVacanciesCount = calculateActiveVacanciesCount(db.positions);
  const activelyHiringRolesCount = db.positions.filter(
    (p) =>
      p.isPublished &&
      p.recruitmentStatus === "ACTIVELY_HIRING" &&
      p.approvedVacancies > 0
  ).length;

  const stats = {
    totalApplications: activeApps.length,
    archivedApplications: visibleApplications.filter((a) => a.isArchived).length,
    activeVacancies: activeVacanciesCount,
    activelyHiringRolesCount,
    pendingReviews: activeApps.filter(
      (a) =>
        a.pipelineStatus === "APPLICATION_RECEIVED" ||
        a.pipelineStatus === "HR_SCREENING"
    ).length,
    shortlistedCandidates: activeApps.filter(
      (a) => a.pipelineStatus === "SHORTLISTED"
    ).length,
    technicalAssessments: activeApps.filter(
      (a) => a.pipelineStatus === "TECHNICAL_ASSESSMENT"
    ).length,
    interviewsScheduled: activeApps.filter(
      (a) =>
        a.pipelineStatus === "DEPARTMENT_LEAD_INTERVIEW" ||
        a.pipelineStatus === "FOUNDER_REVIEW"
    ).length,
    selectedCandidates: activeApps.filter(
      (a) =>
        a.pipelineStatus === "OFFER_EXTENDED" || a.pipelineStatus === "HIRED"
    ).length,
    rejectedCandidates: activeApps.filter(
      (a) => a.pipelineStatus === "REJECTED"
    ).length,
    talentPoolEntries: activeApps.filter(
      (a) => a.pipelineStatus === "TALENT_POOL" || a.isTalentPoolGeneral
    ).length,
  };

  const sanitizedAdminUsers =
    session.role === "FOUNDER" || session.role === "HR_ADMIN"
      ? db.adminUsers.map((u) => ({
          id: u.id,
          email: u.email,
          name: u.name,
          role: u.role,
          departmentSlug: u.departmentSlug,
          isActive: u.isActive,
          lastLoginAt: u.lastLoginAt,
          createdAt: u.createdAt,
        }))
      : [];

  return NextResponse.json({
    ok: true,
    currentUser: {
      id: session.userId,
      email: session.email,
      name: session.name,
      role: session.role,
      departmentSlug: session.departmentSlug,
    },
    stats,
    departments: [...db.departments].sort((a, b) => a.sortOrder - b.sortOrder),
    positions: [...db.positions].sort((a, b) => a.roleNumber - b.roleNumber),
    proposedPhases: PROPOSED_RECRUITMENT_PHASES,
    applications,
    page,
    pageCount,
    matchedApplications: matches.length,
    adminUsers: sanitizedAdminUsers,
    auditLogs:
      session.role === "FOUNDER" || session.role === "HR_ADMIN"
        ? db.auditLogs.slice(0, 120)
        : [],
  }, { headers: { "Cache-Control": "private, no-store" } });
}
