import crypto from "node:crypto";
import { NextResponse } from "next/server";

import {
  PIPELINE_STAGES,
  type PipelineStatus,
} from "@/data/careers-seed";
import {
  sendCandidateStageNotificationEmail,
  type EmailNotificationResult,
} from "@/lib/recruitment-mail";
import {
  canAccessApplication,
  deleteApplication,
  persistRecruitmentDb,
  readRecruitmentDb,
  recordAuditLog,
  verifyAdminSessionFromRequest,
  type StoredApplication,
  type StoredInterview,
} from "@/lib/recruitment-store";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const ALLOWED_PIPELINE_STATUSES = new Set<PipelineStatus>(
  PIPELINE_STAGES.map((s) => s.id)
);

function sendInterviewInvitation(app: StoredApplication, interview: StoredInterview) {
  const stageLabels = {
    FOUNDER_REVIEW: "Founder Review",
    HR_SCREENING: "HR Screening",
    DEPARTMENT_LEAD_INTERVIEW: "Department Lead Interview",
  };
  const stageLabel = stageLabels[interview.stage];
  return sendCandidateStageNotificationEmail({
    candidateName: app.fullName,
    candidateEmail: app.email,
    positionTitle: app.appliedPositionTitle,
    referenceId: app.referenceId,
    notificationType: "INTERVIEW_INVITATION",
    newStatusLabel: stageLabel,
    customMessage: interview.summaryNotes || undefined,
    interviewDetails: {
      stageLabel,
      scheduledAtIso: interview.scheduledAt,
      durationMinutes: interview.durationMinutes,
      meetingLink: interview.meetingLink,
      interviewerName: interview.interviewerName,
    },
  });
}

export async function GET(request: Request) {
  const session = await verifyAdminSessionFromRequest(request);
  if (!session) return NextResponse.json({ ok: false, error: "Unauthorized." }, { status: 401 });

  const id = new URL(request.url).searchParams.get("id");
  const db = await readRecruitmentDb();
  const application = db.applications.find((item) => item.id === id);
  if (!application || !canAccessApplication(session, application)) {
    return NextResponse.json({ ok: false, error: "Application not found." }, { status: 404 });
  }
  return NextResponse.json({ ok: true, application }, { headers: { "Cache-Control": "private, no-store" } });
}

export async function POST(request: Request) {
  const session = await verifyAdminSessionFromRequest(request);
  if (!session) {
    return NextResponse.json(
      { ok: false, error: "Unauthorized." },
      { status: 401 }
    );
  }

  try {
    const body = await request.json();
    const action = String(body.action || "").trim();
    const applicationId = String(body.applicationId || "").trim();

    const db = await readRecruitmentDb();
    const appIndex = db.applications.findIndex((a) => a.id === applicationId);
    if (appIndex === -1) {
      return NextResponse.json(
        { ok: false, error: "Application record not found." },
        { status: 404 }
      );
    }

    const app = db.applications[appIndex];
    if (!canAccessApplication(session, app)) {
      return NextResponse.json(
        {
          ok: false,
          error:
            "Access denied. You do not have permission to modify this candidate record.",
        },
        { status: 403 }
      );
    }

    const now = new Date().toISOString();

    if (action === "update_status") {
      const nextStatus = String(body.pipelineStatus || "") as PipelineStatus;
      const reason = String(body.reason || "").trim() || null;
      const notifyCandidate = Boolean(body.notifyCandidate);

      if (!ALLOWED_PIPELINE_STATUSES.has(nextStatus)) {
        return NextResponse.json(
          { ok: false, error: "Invalid recruitment pipeline stage." },
          { status: 400 }
        );
      }

      if (nextStatus === "TALENT_POOL" && !app.talentPoolConsent) {
        return NextResponse.json(
          { ok: false, error: "The applicant did not consent to Talent Pool retention." },
          { status: 400 },
        );
      }

      // Only Founder or HR Admin can mark Offer Extended or Hired
      if (
        (nextStatus === "OFFER_EXTENDED" || nextStatus === "HIRED") &&
        session.role === "DEPARTMENT_LEAD"
      ) {
        return NextResponse.json(
          {
            ok: false,
            error:
              "Only Founder or HR Admin can finalize Offer Extended or Hired statuses.",
          },
          { status: 403 }
        );
      }

      const previousStatus = app.pipelineStatus;
      app.pipelineStatus = nextStatus;
      app.updatedAt = now;

      app.statusHistory.unshift({
        id: `hist-${crypto.randomUUID()}`,
        fromStatus: previousStatus,
        toStatus: nextStatus,
        changedBy: session.name,
        changedByRole: session.role,
        reason,
        createdAt: now,
      });

      await persistRecruitmentDb(db);

      const stageMeta = PIPELINE_STAGES.find((s) => s.id === nextStatus);
      await recordAuditLog({
        actorEmail: session.email,
        actorName: session.name,
        actorRole: session.role,
        action: "APPLICATION_STATUS_CHANGED",
        entityType: "JOB_APPLICATION",
        entityId: app.id,
        summary: `Moved ${app.fullName} (${app.referenceId}) from ${previousStatus} to ${nextStatus}.`,
      });

      let emailResult: EmailNotificationResult | null = null;
      if (notifyCandidate && stageMeta) {
        emailResult = await sendCandidateStageNotificationEmail({
          candidateName: app.fullName,
          candidateEmail: app.email,
          positionTitle: app.appliedPositionTitle,
          referenceId: app.referenceId,
          notificationType:
            nextStatus === "OFFER_EXTENDED"
              ? "OFFER_NOTIFICATION"
              : "STATUS_UPDATE",
          newStatusLabel: stageMeta.label,
          customMessage: reason || undefined,
        });
      }

      return NextResponse.json({
        ok: true,
        application: app,
        emailResult,
      });
    }

    if (action === "add_note") {
      const content = String(body.content || "").trim();
      if (!content) {
        return NextResponse.json(
          { ok: false, error: "Note content cannot be empty." },
          { status: 400 }
        );
      }

      app.hrNotes.unshift({
        id: `note-${crypto.randomUUID()}`,
        authorName: session.name,
        authorRole: session.role,
        content: content.slice(0, 3000),
        createdAt: now,
      });
      app.updatedAt = now;

      await persistRecruitmentDb(db);

      await recordAuditLog({
        actorEmail: session.email,
        actorName: session.name,
        actorRole: session.role,
        action: "HR_NOTE_ADDED",
        entityType: "JOB_APPLICATION",
        entityId: app.id,
        summary: `Added evaluation note on ${app.fullName} (${app.referenceId}).`,
      });

      return NextResponse.json({ ok: true, application: app });
    }

    if (action === "assign_lead") {
      if (session.role !== "FOUNDER" && session.role !== "HR_ADMIN") {
        return NextResponse.json(
          {
            ok: false,
            error: "Only Founder or HR Admin can assign Department Leads.",
          },
          { status: 403 }
        );
      }

      const leadId = String(body.leadId || "").trim() || null;
      if (!leadId) {
        app.assignedLeadId = null;
        app.assignedLeadName = null;
      } else {
        const matchedLead = db.adminUsers.find((u) => u.id === leadId && u.isActive && u.role === "DEPARTMENT_LEAD");
        if (!matchedLead) {
          return NextResponse.json(
            { ok: false, error: "Selected reviewer account not found." },
            { status: 404 }
          );
        }
        app.assignedLeadId = matchedLead.id;
        app.assignedLeadName = matchedLead.name;
      }

      app.updatedAt = now;
      await persistRecruitmentDb(db);

      await recordAuditLog({
        actorEmail: session.email,
        actorName: session.name,
        actorRole: session.role,
        action: "DEPARTMENT_LEAD_ASSIGNED",
        entityType: "JOB_APPLICATION",
        entityId: app.id,
        summary: app.assignedLeadName
          ? `Assigned ${app.fullName} (${app.referenceId}) to ${app.assignedLeadName}.`
          : `Unassigned reviewer for ${app.fullName} (${app.referenceId}).`,
      });

      return NextResponse.json({ ok: true, application: app });
    }

    if (action === "add_assessment") {
      const title = String(body.title || "").trim();
      const score = String(body.score || "").trim() || null;
      const outcome = (body.outcome || "PENDING") as
        | "PENDING"
        | "PASSED"
        | "NEEDS_REVIEW"
        | "FAILED";
      const feedbackNotes = String(body.feedbackNotes || "").trim();
      const submissionUrl = String(body.submissionUrl || "").trim() || null;

      if (!title || !feedbackNotes) {
        return NextResponse.json(
          {
            ok: false,
            error: "Assessment title and evaluator feedback notes are required.",
          },
          { status: 400 }
        );
      }

      app.assessments.unshift({
        id: `assess-${crypto.randomUUID()}`,
        title,
        evaluatorName: session.name,
        evaluatorRole: session.role,
        score,
        outcome,
        feedbackNotes,
        submissionUrl,
        evaluatedAt: now,
      });
      app.updatedAt = now;

      await persistRecruitmentDb(db);

      await recordAuditLog({
        actorEmail: session.email,
        actorName: session.name,
        actorRole: session.role,
        action: "TECHNICAL_ASSESSMENT_LOGGED",
        entityType: "JOB_APPLICATION",
        entityId: app.id,
        summary: `Logged technical assessment "${title}" (${outcome}) for ${app.fullName} (${app.referenceId}).`,
      });

      return NextResponse.json({ ok: true, application: app });
    }

    if (action === "schedule_interview") {
      const stage = (body.stage || "DEPARTMENT_LEAD_INTERVIEW") as
        | "HR_SCREENING"
        | "DEPARTMENT_LEAD_INTERVIEW"
        | "FOUNDER_REVIEW";
      const scheduledAt = String(body.scheduledAt || "").trim();
      const durationMinutes = body.durationMinutes ?? 45;
      const meetingLink = String(body.meetingLink || "").trim() || null;
      const interviewerName =
        String(body.interviewerName || "").trim() || session.name;
      const summaryNotes = String(body.summaryNotes || "").trim() || null;
      const sendInvitationEmail = Boolean(body.sendInvitationEmail);

      if (!/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}(?::\d{2}(?:\.\d{1,3})?)?(?:Z|[+-]\d{2}:\d{2})$/.test(scheduledAt) || !Number.isFinite(Date.parse(scheduledAt))) {
        return NextResponse.json(
          { ok: false, error: "Please provide a valid interview date, time, and time zone." },
          { status: 400 }
        );
      }

      if (!Number.isInteger(durationMinutes) || durationMinutes < 15 || durationMinutes > 240) {
        return NextResponse.json(
          { ok: false, error: "Interview duration must be 15 to 240 whole minutes." },
          { status: 400 },
        );
      }

      const scheduledIso = new Date(scheduledAt).toISOString();

      const interview: StoredInterview = {
        id: `int-${crypto.randomUUID()}`,
        stage,
        scheduledAt: scheduledIso,
        durationMinutes,
        meetingLink,
        interviewerName,
        status: "SCHEDULED",
        summaryNotes,
        createdAt: now,
      };
      app.interviews.unshift(interview);
      app.updatedAt = now;

      await persistRecruitmentDb(db);

      await recordAuditLog({
        actorEmail: session.email,
        actorName: session.name,
        actorRole: session.role,
        action: "INTERVIEW_SCHEDULED",
        entityType: "JOB_APPLICATION",
        entityId: app.id,
        summary: `Scheduled ${stage} interview for ${app.fullName} (${app.referenceId}) with ${interviewerName}.`,
      });

      const emailResult = sendInvitationEmail ? await sendInterviewInvitation(app, interview) : null;

      return NextResponse.json({
        ok: true,
        application: app,
        emailResult,
      });
    }

    if (action === "send_interview_invite") {
      const interview = app.interviews.find((item) => item.id === body.interviewId);
      if (!interview || interview.status !== "SCHEDULED" || Date.parse(interview.scheduledAt) <= Date.now()) {
        return NextResponse.json({ ok: false, error: "No upcoming interview found." }, { status: 404 });
      }
      const emailResult = await sendInterviewInvitation(app, interview);
      return NextResponse.json({ ok: true, emailResult });
    }

    if (action === "toggle_archive") {
      if (session.role !== "FOUNDER" && session.role !== "HR_ADMIN") {
        return NextResponse.json(
          {
            ok: false,
            error: "Only Founder or HR Admin can archive candidate applications.",
          },
          { status: 403 }
        );
      }

      app.isArchived = !app.isArchived;
      app.updatedAt = now;
      await persistRecruitmentDb(db);

      await recordAuditLog({
        actorEmail: session.email,
        actorName: session.name,
        actorRole: session.role,
        action: app.isArchived ? "APPLICATION_ARCHIVED" : "APPLICATION_RESTORED",
        entityType: "JOB_APPLICATION",
        entityId: app.id,
        summary: `${app.isArchived ? "Archived" : "Restored"} application ${
          app.referenceId
        } (${app.fullName}).`,
      });

      return NextResponse.json({ ok: true, application: app });
    }

    if (action === "delete_permanently") {
      if (session.role !== "FOUNDER") {
        return NextResponse.json(
          {
            ok: false,
            error:
              "Only Founder / Super Admin can permanently purge applicant records under data retention policy.",
          },
          { status: 403 }
        );
      }

      await deleteApplication(applicationId, session);

      return NextResponse.json({
        ok: true,
        deletedId: applicationId,
      });
    }

    return NextResponse.json(
      { ok: false, error: "Unsupported application action." },
      { status: 400 }
    );
  } catch (err) {
    console.error("[api/recruitment/admin/applications] Error:", err);
    return NextResponse.json(
      { ok: false, error: "Failed to update application record." },
      { status: 500 }
    );
  }
}
