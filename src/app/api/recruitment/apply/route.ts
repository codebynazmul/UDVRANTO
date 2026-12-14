import crypto from "node:crypto";
import { after, NextResponse } from "next/server";
import { DEFAULT_SCREENING_QUESTIONS } from "@/data/careers-seed";
import { isApplicationDeadlinePassed } from "@/lib/recruitment-deadline";
import { MAX_APPLICATION_BYTES, MAX_RESUME_BYTES, readBoundedBody, RequestBodyTooLarge } from "@/lib/request-body";

import {
  sendCandidateConfirmationEmail,
  sendHrNewApplicationNotification,
} from "@/lib/recruitment-mail";
import {
  consumeRequestLimit,
  trustedClientIdentifier,
  insertApplication,
  readRecruitmentDb,
  RecruitmentSubmissionError,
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
    const client = trustedClientIdentifier(request);
    if (!(await consumeRequestLimit("apply", 60, 900)) ||
      (client && !(await consumeRequestLimit("apply-client", 6, 900, client)))) {
      return NextResponse.json(
        { ok: false, error: "Too many submission attempts. Please try again shortly." },
        { status: 429, headers: { "Retry-After": "900" } },
      );
    }

    const body = await readBoundedBody(request, MAX_APPLICATION_BYTES);
    const formData = await body.formData().catch(() => null);
    if (!formData) {
      return NextResponse.json({ ok: false, error: "Invalid application form." }, { status: 400 });
    }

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
    const matchedJob = !isTalentPoolGeneral && jobSlug
      ? db.positions.find((p) => p.slug === jobSlug && p.isPublished)
      : undefined;

    if (!isTalentPoolGeneral && !matchedJob) {
      return NextResponse.json(
        { ok: false, error: "The selected job position could not be found." },
        { status: 404 }
      );
    }

    if (matchedJob && (matchedJob.recruitmentStatus === "CLOSED" || isApplicationDeadlinePassed(matchedJob.applicationDeadline))) {
      return NextResponse.json(
        {
          ok: false,
          error:
            "This position is currently closed and not accepting new submissions.",
        },
        { status: 400 }
      );
    }

    const department = db.departments.find(
      (item) => item.slug === (matchedJob?.departmentSlug ?? preferredDepartmentSlug),
    );
    if (!department) {
      return NextResponse.json({ ok: false, error: "Please select a valid department." }, { status: 400 });
    }

    const isTalentPoolSubmission =
      isTalentPoolGeneral ||
      (matchedJob ? matchedJob.recruitmentStatus === "TALENT_POOL" : true);

    if (isTalentPoolSubmission && !talentPoolConsent) {
      return NextResponse.json({ ok: false, error: "Please consent to Talent Pool retention to enroll." }, { status: 400 });
    }

    let rawAnswers: unknown;
    try {
      rawAnswers = JSON.parse(screeningAnswersJson);
    } catch {
      rawAnswers = null;
    }
    if (!rawAnswers || typeof rawAnswers !== "object" || Array.isArray(rawAnswers)) {
      return NextResponse.json({ ok: false, error: "Please complete the screening questions." }, { status: 400 });
    }

    if (matchedJob?.customScreeningQuestions.length && formData.get("screeningVersion") !== matchedJob.updatedAt) {
      return NextResponse.json({ ok: false, error: "The screening questions changed. Reload the form and try again." }, { status: 409 });
    }

    const questions = [
      ...DEFAULT_SCREENING_QUESTIONS,
      ...(matchedJob?.customScreeningQuestions ?? []).map((prompt, index) => ({
        id: `custom-${index}`,
        prompt,
        isRequired: false,
      })),
    ];
    const parsedScreeningAnswers: StoredScreeningAnswer[] = [];
    for (const question of questions) {
      const raw = question.id === "sq-weekly-hours"
        ? weeklyHoursCommitment
        : Object.hasOwn(rawAnswers, question.id)
          ? (rawAnswers as Record<string, unknown>)[question.id]
          : undefined;
      const answerText = typeof raw === "string" ? raw.trim() : "";
      if ((question.isRequired && !answerText) || answerText.length > 3000) {
        return NextResponse.json(
          { ok: false, error: "Complete all required screening questions in 3,000 characters or fewer." },
          { status: 400 },
        );
      }
      if (answerText) {
        parsedScreeningAnswers.push({ id: `ans-${crypto.randomUUID()}`, questionText: question.prompt, answerText });
      }
    }

    // Validate the uploaded resume before opening the database transaction.
    const resumeFile = formData.get("resume");
    if (!resumeFile || !(resumeFile instanceof File)) {
      return NextResponse.json(
        {
          ok: false,
          error: "Please upload your Resume / CV in PDF or DOCX format (max 4 MiB).",
        },
        { status: 400 }
      );
    }

    if (resumeFile.size > MAX_RESUME_BYTES) throw new RequestBodyTooLarge();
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
      storedFileName: `cv-${crypto.randomUUID()}.${validation.detectedType}`,
      mimeType:
        validation.detectedType === "pdf"
          ? "application/pdf"
          : "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
      fileSizeBytes: resumeBuffer.byteLength,
      sha256Checksum: crypto.createHash("sha256").update(resumeBuffer).digest("hex"),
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
      preferredDepartmentSlug: department.slug,
      preferredDepartmentName: department.name,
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
      talentPoolConsent,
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

    const inserted = await insertApplication(newApplication, resumeBuffer, matchedJob?.updatedAt, {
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

    if (inserted) {
      after(async () => {
        const results = await Promise.all([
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
            departmentName: department.name,
            referenceId,
            isTalentPool: isTalentPoolSubmission,
          }),
        ]);
        for (const [index, result] of results.entries()) {
          if (result.configured && !result.delivered) {
            console.warn("[recruitment] Application email failed", { referenceId, kind: index === 0 ? "candidate" : "hr" });
          }
        }
      });
    }

    return NextResponse.json({ ok: true }, { status: 202 });
  } catch (err) {
    if (err instanceof RequestBodyTooLarge) {
      return NextResponse.json({ ok: false, error: "The application is too large. CVs can be up to 4 MiB." }, { status: 413 });
    }
    if (err instanceof RecruitmentSubmissionError) {
      return NextResponse.json({ ok: false, error: err.message }, { status: err.status });
    }
    console.error("[api/recruitment/apply] Error:", err);
    return NextResponse.json(
      {
        ok: false,
        error:
          "Failed to process your application. Please try again.",
      },
      { status: 500 }
    );
  }
}
