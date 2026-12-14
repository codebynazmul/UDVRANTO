import { NextResponse } from "next/server";

import {
  readRecruitmentDb,
  recordAuditLog,
  verifyAdminSessionFromRequest,
} from "@/lib/recruitment-store";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

function sanitizeCsvField(raw: string | number | boolean | null | undefined): string {
  const str = raw == null ? "" : String(raw);
  // Mitigate CSV formula injection (=, +, -, @, tab, CR)
  const neutralized = /^[=+\-@\t\r]/.test(str) ? `'${str}` : str;
  const escaped = neutralized.replace(/"/g, '""');
  return `"${escaped}"`;
}

export async function GET(request: Request) {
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
        error: "Only Founder or HR Admin accounts are authorized to export candidate data.",
      },
      { status: 403 }
    );
  }

  const db = await readRecruitmentDb();
  const headers = [
    "Reference ID",
    "Submitted At (UTC)",
    "Pipeline Status",
    "Full Name",
    "Email",
    "Phone / WhatsApp",
    "City & Country",
    "Applied Position",
    "Department",
    "General Talent Pool",
    "Years of Experience",
    "Current Status",
    "Preferred Employment",
    "Availability",
    "Weekly Hours",
    "Core Skills",
    "GitHub URL",
    "LinkedIn URL",
    "Portfolio URL",
    "Assigned Reviewer",
    "Talent Pool Consent",
    "Archived",
  ];

  const rows = db.applications.map((app) =>
    [
      app.referenceId,
      app.createdAt,
      app.pipelineStatus,
      app.fullName,
      app.email,
      app.phoneWithCountryCode,
      app.cityCountry,
      app.appliedPositionTitle,
      app.preferredDepartmentName,
      app.isTalentPoolGeneral ? "Yes" : "No",
      app.experienceLevel,
      app.currentStatus,
      app.preferredEmployment,
      app.availability,
      app.weeklyHoursCommitment,
      app.technicalSkills,
      app.githubUrl || "",
      app.linkedinUrl || "",
      app.portfolioUrl || "",
      app.assignedLeadName || "",
      app.talentPoolConsent ? "Yes" : "No",
      app.isArchived ? "Yes" : "No",
    ]
      .map(sanitizeCsvField)
      .join(",")
  );

  const csvContent = [headers.map(sanitizeCsvField).join(","), ...rows].join(
    "\r\n"
  );

  await recordAuditLog({
    actorEmail: session.email,
    actorName: session.name,
    actorRole: session.role,
    action: "CANDIDATE_CSV_EXPORTED",
    entityType: "JOB_APPLICATION",
    entityId: "all",
    summary: `Exported ${db.applications.length} recruitment application records to CSV.`,
  });

  const dateStamp = new Date().toISOString().slice(0, 10);
  return new NextResponse(csvContent, {
    status: 200,
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": `attachment; filename="udvranto-recruitment-export-${dateStamp}.csv"`,
      "Cache-Control": "no-store",
    },
  });
}
