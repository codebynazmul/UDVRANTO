import crypto from "node:crypto";
import { NextResponse } from "next/server";

import {
  sendCandidateConfirmationEmail,
  sendHrNewApplicationNotification,
} from "@/lib/recruitment-mail";
import {
  checkSubmissionRateLimit,
  persistRecruitmentDb,
  readRecruitmentDb,
  recordAuditLog,
  savePrivateResumeFile,
  validateResumeBuffer,
  type StoredApplication,
  type StoredDocument,
  type StoredScreeningAnswer,
} from "@/lib/recruitment-store";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

function isValidEmail(email: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}

function isValidOptionalUrl(raw: string): boolean {
  const trimmed = raw.trim();
  if (!trimmed) return true;
  try {
    const parsed = new URL(
      trimmed.startsWith("http://") || trimmed.startsWith("https://")
        ? trimmed
        : `https://${trimmed}`
    );
    return parsed.protocol === "http:" || parsed.protocol === "https:";
  } catch {
    return false;
  }
}

function normalizeUrl(raw: string): string | null {
  const trimmed = raw.trim();
  if (!trimmed) return null;
  if (trimmed.startsWith("http://") || trimmed.startsWith("https://")) {
    return trimmed;
  }
  return `https://${trimmed}`;
}

function generateReferenceId(): string {
  const chars = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  let code = "";
  const randomBytes = crypto.randomBytes(6);
  for (let i = 0; i < 6; i++) {
    code += chars[randomBytes[i] % chars.length];
  }
  return `UDV-2026-${code}`;
}

export async function POST(request: Request) {
  try {
    const forwardedFor = request.headers.get("x-forwarded-for");
    const ipAddress = forwardedFor
      ? forwardedFor.split(",")[0].trim()
      : "127.0.0.1";

    const rateCheck = checkSubmissionRateLimit(ipAddress);
    if (!rateCheck.allowed) {
      return NextResponse.json(
        {
          ok: false,
          error: `Too many application submissions from your network. Please wait ${
            rateCheck.retryAfterSeconds ?? 60
          } seconds before trying again.`,
        },
        { status: 429 }
      );
    }

    const formData = await request.formData();

    // Bot protection honeypot check
    const honeypot = String(formData.get("companyWebsiteTrap") || "").trim();
    if (honeypot.length > 0) {
      return NextResponse.json(
        { ok: false, error: "Automated submission rejected." },
        { status: 400 }
      );
    }

    const isTalentPoolGeneral =
      String(formData.get("isTalentPoolGeneral") || "false") === "true";
    const jobSlug = String(formData.get("jobSlug") || "").trim() || null;

    // Personal Information
    const fullName = String(formData.get("fullName") || "").trim();
    const email = String(formData.get("email") || "")
      .trim()
      .toLowerCase();
    const phoneWithCountryCode = String(
      formData.get("phoneWithCountryCode") || ""
    ).trim();
    const cityCountry = String(formData.get("cityCountry") || "").trim();
    const education = String(formData.get("education") || "").trim() || null;

    // Professional Information
    const preferredDepartmentSlug = String(
      formData.get("preferredDepartmentSlug") || ""
    ).trim();
    const areaOfExpertise =
      String(formData.get("areaOfExpertise") || "").trim() || null;
    const experienceLevel = String(formData.get("experienceLevel") || "").trim();
    const technicalSkills = String(formData.get("technicalSkills") || "").trim();
    const currentStatus = String(formData.get("currentStatus") || "").trim();
    const preferredEmployment = String(
      formData.get("preferredEmployment") || ""
    ).trim();
    const availability = String(formData.get("availability") || "").trim();
    const expectedCompensation =
      String(formData.get("expectedCompensation") || "").trim() || null;

    // Portfolio & Links
    const githubRaw = String(formData.get("githubUrl") || "").trim();
    const linkedinRaw = String(formData.get("linkedinUrl") || "").trim();
    const portfolioRaw = String(formData.get("portfolioUrl") || "").trim();
    const projectLinks =
      String(formData.get("projectLinks") || "").trim() || null;

    // Screening & Cover Letter
    const coverLetter = String(formData.get("coverLetter") || "").trim();
    const weeklyHoursCommitment = String(
      formData.get("weeklyHoursCommitment") || ""
    ).trim();
    const screeningAnswersJson = String(
      formData.get("screeningAnswers") || "[]"
    );

    // Consents
    const dataProcessingConsent =
      String(formData.get("dataProcessingConsent") || "false") === "true";
    const talentPoolConsent =
      String(formData.get("talentPoolConsent") || "false") === "true";

    // Validate required fields
    if (!fullName || fullName.length < 2 || fullName.length > 120) {
      return NextResponse.json(
        { ok: false, error: "Please enter your full name." },
        { status: 400 }
      );
    }
    if (!isValidEmail(email)) {
      return NextResponse.json(
        { ok: false, error: "Please enter a valid email address." },
        { status: 400 }
      );
    }
    if (!phoneWithCountryCode || phoneWithCountryCode.length < 6) {
      return NextResponse.json(
        {
          ok: false,
          error: "Please provide your phone / WhatsApp number with country code.",
        },
        { status: 400 }
      );
    }
    if (!cityCountry || cityCountry.length < 2) {
      return NextResponse.json(
        { ok: false, error: "Please enter your city and country." },
        { status: 400 }
      );
    }
    if (!preferredDepartmentSlug) {
      return NextResponse.json(
        { ok: false, error: "Please select a department." },
        { status: 400 }
      );
    }
    if (!experienceLevel) {
      return NextResponse.json(
        { ok: false, error: "Please select your years of experience." },
        { status: 400 }
      );
    }
    if (!technicalSkills || technicalSkills.length < 3) {
      return NextResponse.json(
        {
          ok: false,
          error: "Please list your core technical skills, tools, or languages.",
        },
        { status: 400 }
      );
    }
    if (!currentStatus) {
      return NextResponse.json(
        {
          ok: false,
          error: "Please select your current employment or student status.",
        },
        { status: 400 }
      );
    }
    if (!preferredEmployment) {
      return NextResponse.json(
        { ok: false, error: "Please select your preferred employment type." },
        { status: 400 }
      );
    }
    if (!availability) {
      return NextResponse.json(
        { ok: false, error: "Please specify your availability / notice period." },
        { status: 400 }
      );
    }
    if (!weeklyHoursCommitment) {
      return NextResponse.json(
        { ok: false, error: "Please indicate how many hours per week you can commit." },
        { status: 400 }
      );
    }
    if (!coverLetter || coverLetter.length < 20) {
      return NextResponse.json(
        {
          ok: false,
          error:
            "Please include a brief cover letter or statement of interest (at least 20 characters).",
        },
        { status: 400 }
      );
    }
    if (!dataProcessingConsent) {
      return NextResponse.json(
        {
          ok: false,
          error:
            "You must consent to recruitment data processing in order to submit your application.",
        },
        { status: 400 }
      );
    }

    if (
      !isValidOptionalUrl(githubRaw) ||
      !isValidOptionalUrl(linkedinRaw) ||
      !isValidOptionalUrl(portfolioRaw)
    ) {
      return NextResponse.json(
        {
          ok: false,
          error:
            "One or more profile URLs (GitHub, LinkedIn, or Portfolio) are invalid.",
        },
        { status: 400 }
      );
    }

    const db = await readRecruitmentDb();
    const matchedJob = jobSlug
      ? db.positions.find((p) => p.slug === jobSlug && p.isPublished)
      : undefined;

    if (!isTalentPoolGeneral && !matchedJob) {
      return NextResponse.json(
        { ok: false, error: "The selected job position could not be found." },
        { status: 404 }
      );
    }

    if (matchedJob && matchedJob.recruitmentStatus === "CLOSED") {
      return NextResponse.json(
        {
          ok: false,
          error:
            "This position is currently closed and not accepting new submissions.",
        },
        { status: 400 }
      );
    }

    // Check duplicate active application for the same email + role
    const targetRoleKey = isTalentPoolGeneral
      ? `talent-pool:${preferredDepartmentSlug}`
      : `role:${matchedJob!.slug}`;

    const duplicateExisting = db.applications.find((app) => {
      if (app.isArchived) return false;
      if (app.email.toLowerCase() !== email) return false;
      if (app.pipelineStatus === "REJECTED") return false;
      const appKey = app.isTalentPoolGeneral
        ? `talent-pool:${app.preferredDepartmentSlug}`
        : `role:${app.jobSlug}`;
      return appKey === targetRoleKey;
    });

    if (duplicateExisting) {
      return NextResponse.json(
        {
          ok: false,
          error: `An active application from ${email} is already on file for this role (Reference ID: ${duplicateExisting.referenceId}).`,
        },
        { status: 409 }
      );
    }

    // Validate & store uploaded resume
    const resumeFile = formData.get("resume");
    if (!resumeFile || !(resumeFile instanceof File)) {
      return NextResponse.json(
        {
          ok: false,
          error: "Please upload your Resume / CV in PDF or DOCX format (max 5 MB).",
        },
        { status: 400 }
      );
    }

    const arrayBuf = await resumeFile.arrayBuffer();
    const resumeBuffer = Buffer.from(arrayBuf);
    const validation = validateResumeBuffer(
      resumeFile.name,
      resumeFile.type,
      resumeBuffer
    );

    if (!validation.valid || !validation.detectedType) {
      return NextResponse.json(
        {
          ok: false,
          error: validation.error || "Invalid resume file uploaded.",
        },
        { status: 400 }
      );
    }

    const storedResume = await savePrivateResumeFile(
      validation.detectedType,
      resumeBuffer
    );

    // Parse screening answers
    let parsedScreeningAnswers: StoredScreeningAnswer[] = [];
    try {
      const rawArr = JSON.parse(screeningAnswersJson);
      if (Array.isArray(rawArr)) {
        parsedScreeningAnswers = rawArr
          .filter(
            (item) =>
              item &&
              typeof item.questionText === "string" &&
              typeof item.answerText === "string" &&
              item.answerText.trim().length > 0
          )
          .map((item) => ({
            id: `ans-${crypto.randomUUID()}`,
            questionText: String(item.questionText).trim().slice(0, 300),
            answerText: String(item.answerText).trim().slice(0, 3000),
          }));
      }
    } catch {
      parsedScreeningAnswers = [];
    }

    const deptObj =
      db.departments.find((d) => d.slug === preferredDepartmentSlug) ||
      (matchedJob
        ? db.departments.find((d) => d.slug === matchedJob.departmentSlug)
        : undefined);

    const departmentName =
      deptObj?.name || matchedJob?.departmentName || "General Studio";
    const departmentSlug =
      deptObj?.slug || matchedJob?.departmentSlug || preferredDepartmentSlug;

    const isTalentPoolSubmission =
      isTalentPoolGeneral ||
      (matchedJob ? matchedJob.recruitmentStatus === "TALENT_POOL" : true);

    const initialStatus = isTalentPoolGeneral
      ? "TALENT_POOL"
      : "APPLICATION_RECEIVED";

    const now = new Date();
    const nowIso = now.toISOString();
    // 12-month default retention policy
    const retentionDate = new Date(now.getTime() + 365 * 24 * 60 * 60 * 1000);

    const applicationId = `app-${crypto.randomUUID()}`;
    const referenceId = generateReferenceId();

    const docRecord: StoredDocument = {
      id: `doc-${crypto.randomUUID()}`,
      applicationId,
      originalFileName: resumeFile.name.replace(/[^\w.\- ()]/g, "_").slice(0, 140),
      storedFileName: storedResume.storedFileName,
      mimeType:
        validation.detectedType === "pdf"
          ? "application/pdf"
          : "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
      fileSizeBytes: resumeBuffer.byteLength,
      sha256Checksum: storedResume.sha256Checksum,
      uploadedAt: nowIso,
    };

    const appliedPositionTitle = isTalentPoolGeneral
      ? `General Talent Pool${areaOfExpertise ? ` — ${areaOfExpertise}` : ""}`
      : matchedJob!.title;

    const newApplication: StoredApplication = {
      id: applicationId,
      referenceId,
      jobPositionId: matchedJob ? matchedJob.id : null,
      jobSlug: matchedJob ? matchedJob.slug : null,
      appliedPositionTitle,
      preferredDepartmentSlug: departmentSlug,
      preferredDepartmentName: departmentName,
      isTalentPoolGeneral,
      areaOfExpertise,
      fullName,
      email,
      phoneWithCountryCode,
      cityCountry,
      education,
      experienceLevel,
      technicalSkills,
      currentStatus,
      preferredEmployment,
      availability,
      expectedCompensation,
      githubUrl: normalizeUrl(githubRaw),
      linkedinUrl: normalizeUrl(linkedinRaw),
      portfolioUrl: normalizeUrl(portfolioRaw),
      projectLinks,
      coverLetter,
      weeklyHoursCommitment,
      pipelineStatus: initialStatus,
      assignedLeadId: null,
      assignedLeadName: null,
      dataProcessingConsent,
      talentPoolConsent: isTalentPoolSubmission ? true : talentPoolConsent,
      isArchived: false,
      retentionExpiresAt: retentionDate.toISOString(),
      documents: [docRecord],
      screeningAnswers: parsedScreeningAnswers,
      statusHistory: [
        {
          id: `hist-${crypto.randomUUID()}`,
          fromStatus: null,
          toStatus: initialStatus,
          changedBy: fullName,
          changedByRole: "APPLICANT",
          reason: isTalentPoolSubmission
            ? "Submitted application for Talent Pool evaluation."
            : "Submitted job application for active vacancy.",
          createdAt: nowIso,
        },
      ],
      assessments: [],
      interviews: [],
      hrNotes: [],
      createdAt: nowIso,
      updatedAt: nowIso,
    };

    db.applications.unshift(newApplication);
    await persistRecruitmentDb(db);

    await recordAuditLog({
      actorEmail: email,
      actorName: fullName,
      actorRole: "APPLICANT",
      action: "APPLICATION_SUBMITTED",
      entityType: "JOB_APPLICATION",
      entityId: applicationId,
      summary: `Submitted ${
        isTalentPoolSubmission ? "Talent Pool" : "active vacancy"
      } application for ${appliedPositionTitle} (${referenceId}).`,
    });

    // Send candidate confirmation & HR notification emails if Resend is configured
    const [candidateEmailResult] = await Promise.all([
      sendCandidateConfirmationEmail({
        candidateName: fullName,
        candidateEmail: email,
        positionTitle: appliedPositionTitle,
        referenceId,
        isTalentPool: isTalentPoolSubmission,
      }),
      sendHrNewApplicationNotification({
        candidateName: fullName,
        positionTitle: appliedPositionTitle,
        departmentName,
        referenceId,
        isTalentPool: isTalentPoolSubmission,
      }),
    ]);

    return NextResponse.json({
      ok: true,
      referenceId,
      applicationId,
      appliedPositionTitle,
      pipelineStatus: initialStatus,
      isTalentPool: isTalentPoolSubmission,
      emailConfirmation: candidateEmailResult,
    });
  } catch (err) {
    console.error("[api/recruitment/apply] Error:", err);
    return NextResponse.json(
      {
        ok: false,
        error:
          err instanceof Error
            ? err.message
            : "Failed to process your application. Please try again.",
      },
      { status: 500 }
    );
  }
}
