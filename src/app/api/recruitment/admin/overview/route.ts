import { NextResponse } from "next/server";

import { PROPOSED_RECRUITMENT_PHASES } from "@/data/careers-seed";
import {
  calculateActiveVacanciesCount,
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

  // RBAC: Department Leads only view applications in their department or assigned to them
  const visibleApplications =
    session.role === "DEPARTMENT_LEAD"
      ? db.applications.filter(
          (app) =>
            app.assignedLeadId === session.userId ||
            (session.departmentSlug &&
              app.preferredDepartmentSlug === session.departmentSlug)
        )
      : db.applications;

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
    applications: visibleApplications,
    adminUsers: sanitizedAdminUsers,
    auditLogs:
      session.role === "FOUNDER" || session.role === "HR_ADMIN"
        ? db.auditLogs.slice(0, 120)
        : [],
  });
}
