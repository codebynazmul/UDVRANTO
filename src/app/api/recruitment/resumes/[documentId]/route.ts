import { NextResponse } from "next/server";

import {
  readPrivateResumeFile,
  readRecruitmentDb,
  recordAuditLog,
  verifyAdminSessionFromRequest,
  type StoredApplication,
  type StoredDocument,
} from "@/lib/recruitment-store";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET(
  request: Request,
  context: { params: Promise<{ documentId: string }> }
) {
  const session = await verifyAdminSessionFromRequest(request);
  if (!session) {
    return NextResponse.json(
      {
        ok: false,
        error: "Unauthorized. Resume files are strictly private to authenticated HR administrators.",
      },
      { status: 401 }
    );
  }

  const { documentId } = await context.params;
  const db = await readRecruitmentDb();

  let matchedApp: StoredApplication | null = null;
  let matchedDoc: StoredDocument | null = null;

  for (const app of db.applications) {
    const doc = app.documents.find((d) => d.id === documentId);
    if (doc) {
      matchedApp = app;
      matchedDoc = doc;
      break;
    }
  }

  if (!matchedApp || !matchedDoc) {
    return NextResponse.json(
      { ok: false, error: "Private resume document not found." },
      { status: 404 }
    );
  }

  // RBAC: Department Leads may only download resumes for candidates in their department or assigned to them
  if (session.role === "DEPARTMENT_LEAD") {
    const allowed =
      matchedApp.assignedLeadId === session.userId ||
      (session.departmentSlug &&
        matchedApp.preferredDepartmentSlug === session.departmentSlug);
    if (!allowed) {
      return NextResponse.json(
        {
          ok: false,
          error:
            "Access denied. You are not authorized to download this candidate's resume.",
        },
        { status: 403 }
      );
    }
  }

  const fileBuffer = await readPrivateResumeFile(matchedDoc.storedFileName);
  if (!fileBuffer) {
    return NextResponse.json(
      {
        ok: false,
        error: "Resume file is no longer available in private server storage.",
      },
      { status: 404 }
    );
  }

  await recordAuditLog({
    actorEmail: session.email,
    actorName: session.name,
    actorRole: session.role,
    action: "PRIVATE_RESUME_DOWNLOADED",
    entityType: "APPLICATION_DOCUMENT",
    entityId: matchedDoc.id,
    summary: `Downloaded private resume "${matchedDoc.originalFileName}" for ${matchedApp.fullName} (${matchedApp.referenceId}).`,
  });

  const safeDownloadName = matchedDoc.originalFileName.replace(
    /[^a-zA-Z0-9._-]/g,
    "_"
  );

  return new NextResponse(new Uint8Array(fileBuffer), {
    status: 200,
    headers: {
      "Content-Type": matchedDoc.mimeType,
      "Content-Disposition": `attachment; filename="${matchedApp.referenceId}-${safeDownloadName}"`,
      "Content-Length": String(fileBuffer.byteLength),
      "Cache-Control": "private, no-store, max-age=0",
      "X-Content-Type-Options": "nosniff",
    },
  });
}
