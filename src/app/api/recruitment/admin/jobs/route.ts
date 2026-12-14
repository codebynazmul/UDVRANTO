import crypto from "node:crypto";
import { NextResponse } from "next/server";
import { isValidDeadline } from "@/lib/recruitment-deadline";

import type { ProposedPhaseId, RecruitmentStatus } from "@/data/careers-seed";
import {
  activateProposedPhase,
  persistRecruitmentDb,
  readRecruitmentDb,
  recordAuditLog,
  verifyAdminSessionFromRequest,
  type StoredJobPosition,
} from "@/lib/recruitment-store";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const ALLOWED_RECRUITMENT_STATUSES: RecruitmentStatus[] = [
  "ACTIVELY_HIRING",
  "TALENT_POOL",
  "CLOSED",
];

const ALLOWED_PHASE_IDS: ProposedPhaseId[] = ["PHASE_1", "PHASE_2", "PHASE_3"];

function slugifyTitle(title: string): string {
  return title
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

export async function POST(request: Request) {
  const session = await verifyAdminSessionFromRequest(request);
  if (!session) {
    return NextResponse.json(
      { ok: false, error: "Unauthorized." },
      { status: 401 }
    );
  }

  if (session.role !== "FOUNDER" && session.role !== "HR_ADMIN") {
    return NextResponse.json(
      {
        ok: false,
        error:
          "Access denied. Only Founder or HR Admin accounts can manage job postings and recruitment phases.",
      },
      { status: 403 }
    );
  }

  try {
    const body = await request.json();
    const action = String(body.action || "").trim();

    const deadline = body.applicationDeadline;
    if ((action === "create_job" || action === "update_job") &&
      deadline != null &&
      (typeof deadline !== "string" || (deadline.trim() && !isValidDeadline(deadline.trim())))) {
      return NextResponse.json(
        { ok: false, error: "Enter a valid application deadline (YYYY-MM-DD)." },
        { status: 400 },
      );
    }

    if (action === "toggle_phase") {
      if (session.role !== "FOUNDER") {
        return NextResponse.json(
          {
            ok: false,
            error:
              "Only Founder / Super Admin can approve and activate recruitment phases.",
          },
          { status: 403 }
        );
      }

      const phaseId = String(body.phaseId || "") as ProposedPhaseId;
      const mode =
        body.mode === "REVERT_TO_TALENT_POOL"
          ? "REVERT_TO_TALENT_POOL"
          : "ACTIVATE";

      if (!ALLOWED_PHASE_IDS.includes(phaseId)) {
        return NextResponse.json(
          { ok: false, error: "Invalid recruitment phase ID." },
          { status: 400 }
        );
      }

      const updatedPositions = await activateProposedPhase(phaseId, mode, {
        email: session.email,
        name: session.name,
        role: session.role,
      });

      return NextResponse.json({
        ok: true,
        positions: updatedPositions,
      });
    }

    if (action === "reset_all_to_talent_pool") {
      if (session.role !== "FOUNDER") {
        return NextResponse.json(
          {
            ok: false,
            error:
              "Only Founder / Super Admin can reset all positions to Talent Pool mode.",
          },
          { status: 403 }
        );
      }

      const db = await readRecruitmentDb();
      const now = new Date().toISOString();
      for (const pos of db.positions) {
        pos.recruitmentStatus = "TALENT_POOL";
        pos.approvedVacancies = 0;
        pos.updatedAt = now;
      }
      await persistRecruitmentDb(db);

      await recordAuditLog({
        actorEmail: session.email,
        actorName: session.name,
        actorRole: session.role,
        action: "ALL_ROLES_RESET_TO_TALENT_POOL",
        entityType: "JOB_POSITION",
        entityId: "all",
        summary: "Reset all job roles to Talent Pool mode (0 active vacancies).",
      });

      return NextResponse.json({ ok: true, positions: db.positions });
    }

    if (action === "update_job") {
      const slug = String(body.slug || "").trim();
      const db = await readRecruitmentDb();
      const job = db.positions.find((p) => p.slug === slug);

      if (!job) {
        return NextResponse.json(
          { ok: false, error: "Job position not found." },
          { status: 404 }
        );
      }

      const nextStatus = String(
        body.recruitmentStatus || job.recruitmentStatus
      ) as RecruitmentStatus;

      if (!ALLOWED_RECRUITMENT_STATUSES.includes(nextStatus)) {
        return NextResponse.json(
          { ok: false, error: "Invalid recruitment status." },
          { status: 400 }
        );
      }

      const requestedVacancies =
        typeof body.approvedVacancies === "number"
          ? Math.max(0, Math.min(50, Math.floor(body.approvedVacancies)))
          : job.approvedVacancies;

      job.recruitmentStatus = nextStatus;
      job.approvedVacancies =
        nextStatus === "ACTIVELY_HIRING"
          ? Math.max(1, requestedVacancies)
          : 0;

      if (typeof body.title === "string" && body.title.trim()) {
        job.title = body.title.trim();
      }
      if (typeof body.employmentType === "string") {
        job.employmentType = body.employmentType.trim() || null;
      }
      if (typeof body.experienceLevel === "string") {
        job.experienceLevel = body.experienceLevel.trim() || null;
      }
      if (typeof body.workArrangement === "string") {
        job.workArrangement = body.workArrangement.trim() || null;
      }
      if (typeof body.applicationDeadline === "string") {
        job.applicationDeadline = body.applicationDeadline.trim() || null;
      }
      if (
        typeof body.shortDescription === "string" &&
        body.shortDescription.trim()
      ) {
        job.shortDescription = body.shortDescription.trim();
      }
      if (typeof body.overview === "string" && body.overview.trim()) {
        job.overview = body.overview.trim();
      }
      if (
        typeof body.expectedContribution === "string" &&
        body.expectedContribution.trim()
      ) {
        job.expectedContribution = body.expectedContribution.trim();
      }
      if (
        typeof body.experienceRequirements === "string" &&
        body.experienceRequirements.trim()
      ) {
        job.experienceRequirements = body.experienceRequirements.trim();
      }
      if (typeof body.isPublished === "boolean") {
        job.isPublished = body.isPublished;
      }

      if (Array.isArray(body.responsibilities)) {
        job.responsibilities = body.responsibilities
          .map((item: unknown) => String(item).trim())
          .filter(Boolean);
      }
      if (Array.isArray(body.technicalSkills)) {
        job.technicalSkills = body.technicalSkills
          .map((item: unknown) => String(item).trim())
          .filter(Boolean);
      }
      if (Array.isArray(body.preferredQualifications)) {
        job.preferredQualifications = body.preferredQualifications
          .map((item: unknown) => String(item).trim())
          .filter(Boolean);
      }
      if (Array.isArray(body.toolsAndTech)) {
        job.toolsAndTech = body.toolsAndTech
          .map((item: unknown) => String(item).trim())
          .filter(Boolean);
      }
      if (Array.isArray(body.skillTags)) {
        job.skillTags = body.skillTags
          .map((item: unknown) => String(item).trim())
          .filter(Boolean);
      }
      if (Array.isArray(body.customScreeningQuestions)) {
        job.customScreeningQuestions = body.customScreeningQuestions
          .map((item: unknown) => String(item).trim())
          .filter(Boolean);
      }

      job.updatedAt = new Date().toISOString();
      await persistRecruitmentDb(db);

      await recordAuditLog({
        actorEmail: session.email,
        actorName: session.name,
        actorRole: session.role,
        action: "JOB_POSITION_UPDATED",
        entityType: "JOB_POSITION",
        entityId: job.id,
        summary: `Updated ${job.title} — Status: ${job.recruitmentStatus}, Vacancies: ${job.approvedVacancies}, Published: ${job.isPublished}.`,
      });

      return NextResponse.json({
        ok: true,
        job,
        positions: db.positions,
      });
    }

    if (action === "create_job") {
      const title = String(body.title || "").trim();
      const departmentSlug = String(body.departmentSlug || "").trim();
      if (!title || !departmentSlug) {
        return NextResponse.json(
          {
            ok: false,
            error: "Position title and department are required.",
          },
          { status: 400 }
        );
      }

      const db = await readRecruitmentDb();
      const dept = db.departments.find((d) => d.slug === departmentSlug);
      if (!dept) {
        return NextResponse.json(
          { ok: false, error: "Selected department does not exist." },
          { status: 400 }
        );
      }

      const baseSlug = slugifyTitle(title);
      if (!baseSlug) {
        return NextResponse.json(
          { ok: false, error: "Could not generate valid URL slug from title." },
          { status: 400 }
        );
      }
      const slug = db.positions.some((p) => p.slug === baseSlug)
        ? `${baseSlug}-${crypto.randomBytes(2).toString("hex")}`
        : baseSlug;

      const nextStatus: RecruitmentStatus = ALLOWED_RECRUITMENT_STATUSES.includes(
        body.recruitmentStatus
      )
        ? body.recruitmentStatus
        : "TALENT_POOL";

      const now = new Date().toISOString();
      const maxRoleNumber = db.positions.reduce(
        (max, p) => Math.max(max, p.roleNumber),
        0
      );

      const newJob: StoredJobPosition = {
        id: `job-${slug}`,
        roleNumber: maxRoleNumber + 1,
        slug,
        title,
        departmentId: dept.id,
        departmentSlug: dept.slug,
        departmentName: dept.name,
        departmentCode: dept.code,
        recruitmentStatus: nextStatus,
        approvedVacancies:
          nextStatus === "ACTIVELY_HIRING"
            ? Math.max(1, Number(body.approvedVacancies || 1))
            : 0,
        proposedPhase: null,
        proposedVacancies: 0,
        sharedVacancyGroup: null,
        employmentType: body.employmentType
          ? String(body.employmentType).trim()
          : null,
        experienceLevel: body.experienceLevel
          ? String(body.experienceLevel).trim()
          : null,
        workArrangement: body.workArrangement
          ? String(body.workArrangement).trim()
          : null,
        applicationDeadline: body.applicationDeadline
          ? String(body.applicationDeadline).trim()
          : null,
        shortDescription:
          String(body.shortDescription || "").trim() ||
          `Contribute to ${dept.name} initiatives at UDVRANTO Studio.`,
        overview:
          String(body.overview || "").trim() ||
          `Join UDVRANTO Studio as a ${title} within our ${dept.name} department.`,
        expectedContribution:
          String(body.expectedContribution || "").trim() ||
          `Deliver high-impact engineering, product, or operational outcomes aligned with UDVRANTO Studio standards.`,
        experienceRequirements:
          String(body.experienceRequirements || "").trim() ||
          "Demonstrated portfolio, project experience, or strong fundamentals in the relevant discipline.",
        skillTags: Array.isArray(body.skillTags)
          ? body.skillTags.map((s: unknown) => String(s).trim()).filter(Boolean)
          : [dept.name],
        toolsAndTech: Array.isArray(body.toolsAndTech)
          ? body.toolsAndTech
              .map((s: unknown) => String(s).trim())
              .filter(Boolean)
          : ["Git"],
        responsibilities: Array.isArray(body.responsibilities)
          ? body.responsibilities
              .map((s: unknown) => String(s).trim())
              .filter(Boolean)
          : [
              `Execute core ${title} deliverables within the ${dept.name} team.`,
            ],
        technicalSkills: Array.isArray(body.technicalSkills)
          ? body.technicalSkills
              .map((s: unknown) => String(s).trim())
              .filter(Boolean)
          : [`Core proficiency in ${title} workflows.`],
        preferredQualifications: Array.isArray(body.preferredQualifications)
          ? body.preferredQualifications
              .map((s: unknown) => String(s).trim())
              .filter(Boolean)
          : ["Strong communication and documentation habits."],
        customScreeningQuestions: Array.isArray(body.customScreeningQuestions)
          ? body.customScreeningQuestions
              .map((s: unknown) => String(s).trim())
              .filter(Boolean)
          : [],
        isPublished: body.isPublished !== false,
        createdAt: now,
        updatedAt: now,
      };

      db.positions.push(newJob);
      await persistRecruitmentDb(db);

      await recordAuditLog({
        actorEmail: session.email,
        actorName: session.name,
        actorRole: session.role,
        action: "JOB_POSITION_CREATED",
        entityType: "JOB_POSITION",
        entityId: newJob.id,
        summary: `Created new position: ${newJob.title} (${newJob.departmentName}).`,
      });

      return NextResponse.json({
        ok: true,
        job: newJob,
        positions: db.positions,
      });
    }

    return NextResponse.json(
      { ok: false, error: "Unsupported job management action." },
      { status: 400 }
    );
  } catch (err) {
    console.error("[api/recruitment/admin/jobs] Error:", err);
    return NextResponse.json(
      { ok: false, error: "Failed to update job position." },
      { status: 500 }
    );
  }
}
