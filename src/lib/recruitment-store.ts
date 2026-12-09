import crypto from "node:crypto";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";

import {
  DEFAULT_SCREENING_QUESTIONS,
  PROPOSED_RECRUITMENT_PHASES,
  SEED_DEPARTMENTS,
  SEED_JOB_POSITIONS,
  type AdminRole,
  type PipelineStatus,
  type ProposedPhaseId,
  type RecruitmentStatus,
} from "@/data/careers-seed";

export interface StoredDepartment {
  id: string;
  code: string;
  slug: string;
  name: string;
  description: string;
  iconName: string;
  sortOrder: number;
  createdAt: string;
  updatedAt: string;
}

export interface StoredJobPosition {
  id: string;
  roleNumber: number;
  slug: string;
  title: string;
  departmentId: string;
  departmentSlug: string;
  departmentName: string;
  departmentCode: string;
  recruitmentStatus: RecruitmentStatus;
  approvedVacancies: number;
  proposedPhase: ProposedPhaseId | null;
  proposedVacancies: number;
  sharedVacancyGroup: string | null;
  employmentType: string | null;
  experienceLevel: string | null;
  workArrangement: string | null;
  applicationDeadline: string | null;
  shortDescription: string;
  overview: string;
  expectedContribution: string;
  experienceRequirements: string;
  skillTags: string[];
  toolsAndTech: string[];
  responsibilities: string[];
  technicalSkills: string[];
  preferredQualifications: string[];
  customScreeningQuestions: string[];
  isPublished: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface StoredDocument {
  id: string;
  applicationId: string;
  originalFileName: string;
  storedFileName: string;
  mimeType: string;
  fileSizeBytes: number;
  sha256Checksum: string;
  uploadedAt: string;
}

export interface StoredScreeningAnswer {
  id: string;
  questionText: string;
  answerText: string;
}

export interface StoredStatusHistory {
  id: string;
  fromStatus: PipelineStatus | null;
  toStatus: PipelineStatus;
  changedBy: string;
  changedByRole: string;
  reason: string | null;
  createdAt: string;
}

export interface StoredAssessment {
  id: string;
  title: string;
  evaluatorName: string;
  evaluatorRole: string;
  score: string | null;
  outcome: "PENDING" | "PASSED" | "NEEDS_REVIEW" | "FAILED";
  feedbackNotes: string;
  submissionUrl: string | null;
  evaluatedAt: string;
}

export interface StoredInterview {
  id: string;
  stage: "HR_SCREENING" | "DEPARTMENT_LEAD_INTERVIEW" | "FOUNDER_REVIEW";
  scheduledAt: string;
  durationMinutes: number;
  meetingLink: string | null;
  interviewerName: string;
  status: "SCHEDULED" | "COMPLETED" | "CANCELLED" | "RESCHEDULED";
  summaryNotes: string | null;
  createdAt: string;
}

export interface StoredHrNote {
  id: string;
  authorName: string;
  authorRole: string;
  content: string;
  createdAt: string;
}

export interface StoredApplication {
  id: string;
  referenceId: string;
  jobPositionId: string | null;
  jobSlug: string | null;
  appliedPositionTitle: string;
  preferredDepartmentSlug: string;
  preferredDepartmentName: string;
  isTalentPoolGeneral: boolean;
  areaOfExpertise: string | null;
  // Applicant profile
  fullName: string;
  email: string;
  phoneWithCountryCode: string;
  cityCountry: string;
  education: string | null;
  experienceLevel: string;
  technicalSkills: string;
  currentStatus: string;
  preferredEmployment: string;
  availability: string;
  expectedCompensation: string | null;
  githubUrl: string | null;
  linkedinUrl: string | null;
  portfolioUrl: string | null;
  projectLinks: string | null;
  coverLetter: string;
  weeklyHoursCommitment: string;
  // Pipeline & governance
  pipelineStatus: PipelineStatus;
  assignedLeadId: string | null;
  assignedLeadName: string | null;
  dataProcessingConsent: boolean;
  talentPoolConsent: boolean;
  isArchived: boolean;
  retentionExpiresAt: string;
  documents: StoredDocument[];
  screeningAnswers: StoredScreeningAnswer[];
  statusHistory: StoredStatusHistory[];
  assessments: StoredAssessment[];
  interviews: StoredInterview[];
  hrNotes: StoredHrNote[];
  createdAt: string;
  updatedAt: string;
}

export interface StoredAdminUser {
  id: string;
  email: string;
  name: string;
  role: AdminRole;
  departmentSlug: string | null;
  passwordHash: string;
  passwordSalt: string;
  isActive: boolean;
  lastLoginAt: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface StoredAuditLog {
  id: string;
  actorEmail: string;
  actorName: string;
  actorRole: string;
  action: string;
  entityType: string;
  entityId: string;
  summary: string;
  createdAt: string;
}

interface RecruitmentDatabaseSchema {
  version: number;
  departments: StoredDepartment[];
  positions: StoredJobPosition[];
  applications: StoredApplication[];
  adminUsers: StoredAdminUser[];
  auditLogs: StoredAuditLog[];
}

export interface AuthenticatedAdminSession {
  token: string;
  userId: string;
  email: string;
  name: string;
  role: AdminRole;
  departmentSlug: string | null;
  expiresAt: number;
}

const globalStore = globalThis as unknown as {
  __udvrantoRecruitmentDb?: RecruitmentDatabaseSchema;
  __udvrantoAdminSessions?: Map<string, AuthenticatedAdminSession>;
  __udvrantoRateLimits?: Map<string, { count: number; resetAt: number }>;
  __udvrantoStorageDir?: string;
};

function resolvePrivateStorageDir(): string {
  if (globalStore.__udvrantoStorageDir) {
    return globalStore.__udvrantoStorageDir;
  }
  const localCandidate = path.resolve(process.cwd(), ".data", "recruitment");
  try {
    fs.mkdirSync(path.join(localCandidate, "private-resumes"), { recursive: true });
    const probe = path.join(localCandidate, ".write-probe");
    fs.writeFileSync(probe, "ok");
    fs.unlinkSync(probe);
    globalStore.__udvrantoStorageDir = localCandidate;
    return localCandidate;
  } catch {
    const tmpCandidate = path.resolve(os.tmpdir(), "udvranto-recruitment");
    fs.mkdirSync(path.join(tmpCandidate, "private-resumes"), { recursive: true });
    globalStore.__udvrantoStorageDir = tmpCandidate;
    return tmpCandidate;
  }
}

function getDbFilePath(): string {
  return path.join(resolvePrivateStorageDir(), "recruitment-db.json");
}

export function getPrivateResumeDirectory(): string {
  const dir = path.join(resolvePrivateStorageDir(), "private-resumes");
  fs.mkdirSync(dir, { recursive: true });
  return dir;
}

function buildInitialSeedDatabase(): RecruitmentDatabaseSchema {
  const now = new Date().toISOString();
  const departments: StoredDepartment[] = SEED_DEPARTMENTS.map((d) => ({
    id: `dept-${d.slug}`,
    code: d.code,
    slug: d.slug,
    name: d.name,
    description: d.description,
    iconName: d.iconName,
    sortOrder: d.sortOrder,
    createdAt: now,
    updatedAt: now,
  }));

  const deptBySlug = new Map(departments.map((d) => [d.slug, d]));

  const positions: StoredJobPosition[] = SEED_JOB_POSITIONS.map((p) => {
    const dept = deptBySlug.get(p.departmentSlug)!;
    return {
      id: `job-${p.slug}`,
      roleNumber: p.roleNumber,
      slug: p.slug,
      title: p.title,
      departmentId: dept.id,
      departmentSlug: dept.slug,
      departmentName: dept.name,
      departmentCode: dept.code,
      recruitmentStatus: p.recruitmentStatus,
      approvedVacancies: p.approvedVacancies,
      proposedPhase: p.proposedPhase,
      proposedVacancies: p.proposedVacancies,
      sharedVacancyGroup: p.sharedVacancyGroup,
      employmentType: p.employmentType,
      experienceLevel: p.experienceLevel,
      workArrangement: p.workArrangement,
      applicationDeadline: p.applicationDeadline,
      shortDescription: p.shortDescription,
      overview: p.overview,
      expectedContribution: p.expectedContribution,
      experienceRequirements: p.experienceRequirements,
      skillTags: [...p.skillTags],
      toolsAndTech: [...p.toolsAndTech],
      responsibilities: [...p.responsibilities],
      technicalSkills: [...p.technicalSkills],
      preferredQualifications: [...p.preferredQualifications],
      customScreeningQuestions: [...p.customScreeningQuestions],
      isPublished: p.isPublished,
      createdAt: now,
      updatedAt: now,
    };
  });

  return {
    version: 1,
    departments,
    positions,
    applications: [],
    adminUsers: [],
    auditLogs: [],
  };
}

export function readRecruitmentDb(): RecruitmentDatabaseSchema {
  const dbPath = getDbFilePath();
  if (fs.existsSync(dbPath)) {
    try {
      const raw = fs.readFileSync(dbPath, "utf-8");
      const parsed = JSON.parse(raw) as RecruitmentDatabaseSchema;
      if (parsed && Array.isArray(parsed.positions) && parsed.positions.length > 0) {
        globalStore.__udvrantoRecruitmentDb = parsed;
        return parsed;
      }
    } catch {
      // Fall through to seed or in-memory
    }
  }

  if (globalStore.__udvrantoRecruitmentDb) {
    return globalStore.__udvrantoRecruitmentDb;
  }

  const seeded = buildInitialSeedDatabase();
  globalStore.__udvrantoRecruitmentDb = seeded;
  persistRecruitmentDb(seeded);
  return seeded;
}

export function persistRecruitmentDb(db: RecruitmentDatabaseSchema): void {
  globalStore.__udvrantoRecruitmentDb = db;
  try {
    const dbPath = getDbFilePath();
    fs.writeFileSync(dbPath, JSON.stringify(db, null, 2), "utf-8");
  } catch (err) {
    console.warn("[recruitment-store] Could not persist DB file:", err);
  }
}

export function calculateActiveVacanciesCount(positions: StoredJobPosition[]): number {
  const activePositions = positions.filter(
    (p) =>
      p.isPublished &&
      p.recruitmentStatus === "ACTIVELY_HIRING" &&
      p.approvedVacancies > 0
  );

  const countedSharedGroups = new Set<string>();
  let total = 0;

  for (const pos of activePositions) {
    if (pos.sharedVacancyGroup) {
      if (countedSharedGroups.has(pos.sharedVacancyGroup)) {
        continue;
      }
      countedSharedGroups.add(pos.sharedVacancyGroup);
    }
    total += pos.approvedVacancies;
  }

  return total;
}

export function getPublicCareersPayload() {
  const db = readRecruitmentDb();
  const publishedPositions = db.positions
    .filter((p) => p.isPublished)
    .sort((a, b) => a.roleNumber - b.roleNumber);

  const activeVacanciesCount = calculateActiveVacanciesCount(publishedPositions);
  const activelyHiringRolesCount = publishedPositions.filter(
    (p) => p.recruitmentStatus === "ACTIVELY_HIRING" && p.approvedVacancies > 0
  ).length;
  const talentPoolRolesCount = publishedPositions.filter(
    (p) => p.recruitmentStatus === "TALENT_POOL"
  ).length;

  return {
    departments: [...db.departments].sort((a, b) => a.sortOrder - b.sortOrder),
    positions: publishedPositions,
    defaultScreeningQuestions: DEFAULT_SCREENING_QUESTIONS,
    stats: {
      departmentsCount: db.departments.length,
      careerOpportunitiesCount: publishedPositions.length,
      technologyPlatformsCount: 2,
      activeVacanciesCount,
      activelyHiringRolesCount,
      talentPoolRolesCount,
    },
  };
}

export function getPublicJobBySlug(slug: string): StoredJobPosition | undefined {
  const db = readRecruitmentDb();
  return db.positions.find((p) => p.slug === slug && p.isPublished);
}

// =========================================================
// Security: Password Hashing (scrypt), Sessions & RBAC
// =========================================================

export function hashPasswordScrypt(password: string, salt?: string): {
  hash: string;
  salt: string;
} {
  const usedSalt = salt || crypto.randomBytes(16).toString("hex");
  const derived = crypto.scryptSync(password, usedSalt, 64).toString("hex");
  return { hash: derived, salt: usedSalt };
}

export function verifyPasswordScrypt(
  password: string,
  expectedHash: string,
  salt: string
): boolean {
  try {
    const derived = crypto.scryptSync(password, salt, 64);
    const expectedBuf = Buffer.from(expectedHash, "hex");
    if (derived.length !== expectedBuf.length) return false;
    return crypto.timingSafeEqual(derived, expectedBuf);
  } catch {
    return false;
  }
}

export function getAdminAuthStatus(): {
  envConfigured: boolean;
  hasClaimedAdmin: boolean;
  requiresFirstRunSetup: boolean;
} {
  const envPass = (process.env.RECRUITMENT_ADMIN_PASSWORD || "").trim();
  const envConfigured = envPass.length > 0;
  const db = readRecruitmentDb();
  const hasClaimedAdmin = db.adminUsers.some((u) => u.isActive);
  return {
    envConfigured,
    hasClaimedAdmin,
    requiresFirstRunSetup: !envConfigured && !hasClaimedAdmin,
  };
}

function getSessionMap(): Map<string, AuthenticatedAdminSession> {
  if (!globalStore.__udvrantoAdminSessions) {
    globalStore.__udvrantoAdminSessions = new Map();
  }
  return globalStore.__udvrantoAdminSessions;
}

export function createAdminSession(user: {
  id: string;
  email: string;
  name: string;
  role: AdminRole;
  departmentSlug: string | null;
}): AuthenticatedAdminSession {
  const token = crypto.randomBytes(32).toString("hex");
  const session: AuthenticatedAdminSession = {
    token,
    userId: user.id,
    email: user.email,
    name: user.name,
    role: user.role,
    departmentSlug: user.departmentSlug,
    expiresAt: Date.now() + 1000 * 60 * 60 * 8, // 8 hours
  };
  getSessionMap().set(token, session);
  return session;
}

export function verifyAdminSessionFromRequest(
  request: Request
): AuthenticatedAdminSession | null {
  const authHeader = request.headers.get("authorization") || "";
  if (!authHeader.toLowerCase().startsWith("bearer ")) {
    return null;
  }
  const token = authHeader.slice(7).trim();
  if (!token) return null;

  const sessionMap = getSessionMap();
  const session = sessionMap.get(token);
  if (!session) return null;

  if (Date.now() > session.expiresAt) {
    sessionMap.delete(token);
    return null;
  }
  return session;
}

export function revokeAdminSession(token: string): void {
  getSessionMap().delete(token);
}

export function recordAuditLog(params: {
  actorEmail: string;
  actorName: string;
  actorRole: string;
  action: string;
  entityType: string;
  entityId: string;
  summary: string;
}): void {
  const db = readRecruitmentDb();
  db.auditLogs.unshift({
    id: `audit-${crypto.randomUUID()}`,
    actorEmail: params.actorEmail,
    actorName: params.actorName,
    actorRole: params.actorRole,
    action: params.action,
    entityType: params.entityType,
    entityId: params.entityId,
    summary: params.summary,
    createdAt: new Date().toISOString(),
  });
  if (db.auditLogs.length > 500) {
    db.auditLogs = db.auditLogs.slice(0, 500);
  }
  persistRecruitmentDb(db);
}

// =========================================================
// Rate Limiting & File Confinement Validation
// =========================================================

export function checkSubmissionRateLimit(ipAddress: string): {
  allowed: boolean;
  retryAfterSeconds?: number;
} {
  if (!globalStore.__udvrantoRateLimits) {
    globalStore.__udvrantoRateLimits = new Map();
  }
  const now = Date.now();
  const windowMs = 15 * 60 * 1000; // 15 minutes
  const maxRequests = 6;

  const existing = globalStore.__udvrantoRateLimits.get(ipAddress);
  if (!existing || now > existing.resetAt) {
    globalStore.__udvrantoRateLimits.set(ipAddress, {
      count: 1,
      resetAt: now + windowMs,
    });
    return { allowed: true };
  }

  if (existing.count >= maxRequests) {
    return {
      allowed: false,
      retryAfterSeconds: Math.ceil((existing.resetAt - now) / 1000),
    };
  }

  existing.count += 1;
  return { allowed: true };
}

export function validateResumeBuffer(
  fileName: string,
  mimeType: string,
  buffer: Buffer
): { valid: boolean; error?: string; detectedType?: "pdf" | "docx" } {
  const maxBytes = 5 * 1024 * 1024; // 5 MB
  if (buffer.byteLength === 0) {
    return { valid: false, error: "Uploaded resume file is empty." };
  }
  if (buffer.byteLength > maxBytes) {
    return {
      valid: false,
      error: "Resume exceeds the maximum allowed file size of 5 MB.",
    };
  }

  const lowerName = fileName.toLowerCase();
  const isPdfExt = lowerName.endsWith(".pdf");
  const isDocxExt = lowerName.endsWith(".docx");

  if (!isPdfExt && !isDocxExt) {
    return {
      valid: false,
      error: "Invalid file format. Only PDF (.pdf) and Word (.docx) files are accepted.",
    };
  }

  // Magic-byte verification:
  // PDF starts with %PDF- (0x25 0x50 0x44 0x46 0x2D)
  // DOCX (ZIP container) starts with PK\x03\x04 (0x50 0x4B 0x03 0x04)
  if (isPdfExt) {
    const header = buffer.subarray(0, 5).toString("ascii");
    if (header !== "%PDF-") {
      return {
        valid: false,
        error: "File content does not match a valid PDF document header.",
      };
    }
    return { valid: true, detectedType: "pdf" };
  }

  if (isDocxExt) {
    if (
      buffer.byteLength < 4 ||
      buffer[0] !== 0x50 ||
      buffer[1] !== 0x4b ||
      buffer[2] !== 0x03 ||
      buffer[3] !== 0x04
    ) {
      return {
        valid: false,
        error: "File content does not match a valid DOCX container signature.",
      };
    }
    return { valid: true, detectedType: "docx" };
  }

  return { valid: false, error: "Unsupported file format." };
}

export function savePrivateResumeFile(
  originalFileName: string,
  detectedType: "pdf" | "docx",
  buffer: Buffer
): {
  storedFileName: string;
  sha256Checksum: string;
  storagePath: string;
} {
  const baseDir = path.resolve(getPrivateResumeDirectory());
  const randomId = crypto.randomUUID();
  const ext = detectedType === "pdf" ? ".pdf" : ".docx";
  const storedFileName = `cv-${randomId}${ext}`;
  const resolvedPath = path.resolve(baseDir, storedFileName);

  // Strict path confinement check
  if (!resolvedPath.startsWith(baseDir + path.sep)) {
    throw new Error("Path traversal blocked.");
  }

  const sha256Checksum = crypto
    .createHash("sha256")
    .update(buffer)
    .digest("hex");

  fs.writeFileSync(resolvedPath, buffer);
  return {
    storedFileName,
    sha256Checksum,
    storagePath: resolvedPath,
  };
}

export function readPrivateResumeFile(storedFileName: string): Buffer | null {
  // Block any directory separators or unusual file names
  if (!/^cv-[a-f0-9-]+\.(pdf|docx)$/i.test(storedFileName)) {
    return null;
  }
  const baseDir = path.resolve(getPrivateResumeDirectory());
  const resolvedPath = path.resolve(baseDir, storedFileName);
  if (!resolvedPath.startsWith(baseDir + path.sep)) {
    return null;
  }
  if (!fs.existsSync(resolvedPath)) {
    return null;
  }
  return fs.readFileSync(resolvedPath);
}

export function deletePrivateResumeFile(storedFileName: string): void {
  if (!/^cv-[a-f0-9-]+\.(pdf|docx)$/i.test(storedFileName)) {
    return;
  }
  const baseDir = path.resolve(getPrivateResumeDirectory());
  const resolvedPath = path.resolve(baseDir, storedFileName);
  if (!resolvedPath.startsWith(baseDir + path.sep)) {
    return;
  }
  try {
    if (fs.existsSync(resolvedPath)) {
      fs.unlinkSync(resolvedPath);
    }
  } catch {
    // ignore cleanup error
  }
}

export function activateProposedPhase(
  phaseId: ProposedPhaseId,
  mode: "ACTIVATE" | "REVERT_TO_TALENT_POOL",
  actor: { email: string; name: string; role: string }
): StoredJobPosition[] {
  const db = readRecruitmentDb();
  const phase = PROPOSED_RECRUITMENT_PHASES.find((p) => p.id === phaseId);
  if (!phase) {
    throw new Error("Invalid recruitment phase.");
  }

  const now = new Date().toISOString();
  const targetSlugs = new Set(phase.items.flatMap((i) => i.slugs));

  for (const pos of db.positions) {
    if (targetSlugs.has(pos.slug)) {
      if (mode === "ACTIVATE") {
        pos.recruitmentStatus = "ACTIVELY_HIRING";
        pos.approvedVacancies = pos.proposedVacancies > 0 ? pos.proposedVacancies : 1;
        pos.isPublished = true;
      } else {
        pos.recruitmentStatus = "TALENT_POOL";
        pos.approvedVacancies = 0;
      }
      pos.updatedAt = now;
    }
  }

  persistRecruitmentDb(db);
  recordAuditLog({
    actorEmail: actor.email,
    actorName: actor.name,
    actorRole: actor.role,
    action: mode === "ACTIVATE" ? "PHASE_ACTIVATED" : "PHASE_REVERTED",
    entityType: "RECRUITMENT_PHASE",
    entityId: phaseId,
    summary: `${mode === "ACTIVATE" ? "Activated" : "Reverted"} ${phase.title} (${phase.totalVacancies} proposed vacancies).`,
  });

  return db.positions;
}
