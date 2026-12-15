import crypto from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import { Pool, type PoolClient } from "pg";
import { isApplicationDeadlinePassed } from "./recruitment-deadline";
import { MAX_RESUME_BYTES } from "./request-body";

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

export function canAccessApplication(
  session: Pick<AuthenticatedAdminSession, "userId" | "departmentSlug" | "role">,
  app: StoredApplication,
): boolean {
  return session.role === "FOUNDER" || session.role === "HR_ADMIN" ||
    (session.role === "DEPARTMENT_LEAD" &&
      (app.assignedLeadId === session.userId || app.preferredDepartmentSlug === session.departmentSlug));
}

const globalStore = globalThis as typeof globalThis & {
  recruitmentPool?: Pool;
  recruitmentReady?: Promise<void>;
};

function getPool(): Pool {
  const connectionString = process.env.RECRUITMENT_DATABASE_URL;
  if (!connectionString) {
    throw new Error("RECRUITMENT_DATABASE_URL is required.");
  }
  return (globalStore.recruitmentPool ??= new Pool({
    connectionString,
    max: 5,
    connectionTimeoutMillis: 5000,
  }));
}

async function initializeRecruitmentStorage() {
  const client = await getPool().connect();
  try {
    await client.query("BEGIN");
    await client.query("SELECT pg_advisory_xact_lock(1357054801)");
    await client.query(`
      CREATE TABLE IF NOT EXISTS recruitment_state (
        id integer PRIMARY KEY CHECK (id = 1),
        data jsonb NOT NULL
      );
      ALTER TABLE recruitment_state ADD COLUMN IF NOT EXISTS revision bigint NOT NULL DEFAULT 0;
      CREATE TABLE IF NOT EXISTS recruitment_resumes (
        name text PRIMARY KEY,
        content bytea NOT NULL
      );
      CREATE TABLE IF NOT EXISTS recruitment_sessions (
        token_hash text PRIMARY KEY,
        data jsonb NOT NULL,
        expires_at timestamptz NOT NULL
      );
      CREATE TABLE IF NOT EXISTS recruitment_rate_limits (
        key text PRIMARY KEY,
        attempts integer NOT NULL,
        expires_at timestamptz NOT NULL
      );
      CREATE INDEX IF NOT EXISTS recruitment_rate_limits_expiry ON recruitment_rate_limits (expires_at);
      -- Hosts like Supabase expose public tables over an HTTP API; RLS with no policies blocks it, and the owning app role bypasses RLS.
      ALTER TABLE recruitment_state ENABLE ROW LEVEL SECURITY;
      ALTER TABLE recruitment_resumes ENABLE ROW LEVEL SECURITY;
      ALTER TABLE recruitment_sessions ENABLE ROW LEVEL SECURITY;
      ALTER TABLE recruitment_rate_limits ENABLE ROW LEVEL SECURITY
    `);
    const state = await client.query("SELECT 1 FROM recruitment_state WHERE id = 1");
    if (!state.rowCount) {
      const legacyDir = process.env.RECRUITMENT_LEGACY_DIR;
      const db: RecruitmentDatabaseSchema = legacyDir
        ? JSON.parse(fs.readFileSync(path.join(legacyDir, "recruitment-db.json"), "utf8"))
        : buildInitialSeedDatabase();
      if (db.version !== 1 || ![db.departments, db.positions, db.applications, db.adminUsers, db.auditLogs].every(Array.isArray)) {
        throw new Error("Unsupported recruitment database format.");
      }
      if (legacyDir) {
        for (const app of db.applications) {
          for (const doc of app.documents) {
            if (!isResumeFileName(doc.storedFileName)) throw new Error("Invalid legacy resume name.");
            const content = fs.readFileSync(path.join(legacyDir, "private-resumes", doc.storedFileName));
            await client.query(
              "INSERT INTO recruitment_resumes (name, content) VALUES ($1, $2)",
              [doc.storedFileName, content],
            );
          }
        }
      }
      await client.query("INSERT INTO recruitment_state (id, data) VALUES (1, $1)", [db]);
    }
    await client.query("COMMIT");
  } catch (error) {
    await client.query("ROLLBACK");
    throw error;
  } finally {
    client.release();
  }
}

async function getRecruitmentPool() {
  globalStore.recruitmentReady ??= initializeRecruitmentStorage().catch((error) => {
    globalStore.recruitmentReady = undefined;
    throw error;
  });
  await globalStore.recruitmentReady;
  return getPool();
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

const revisions = new WeakMap<RecruitmentDatabaseSchema, string>();

export async function readRecruitmentDb(): Promise<RecruitmentDatabaseSchema> {
  const pool = await getRecruitmentPool();
  const { rows: [row] } = await pool.query<{ data: RecruitmentDatabaseSchema; revision: string }>(
    "SELECT data, revision FROM recruitment_state WHERE id = 1",
  );
  if (row.data.applications.some((app) => isExpired(app, Date.now()))) {
    await purgeExpiredApplications();
    return readRecruitmentDb();
  }
  revisions.set(row.data, row.revision);
  return row.data;
}

export async function persistRecruitmentDb(db: RecruitmentDatabaseSchema): Promise<void> {
  const pool = await getRecruitmentPool();
  const result = await pool.query(
    "UPDATE recruitment_state SET data = $1, revision = revision + 1 WHERE id = 1 AND revision = $2",
    [db, revisions.get(db)],
  );
  if (!result.rowCount) {
    throw new Error("Recruitment data changed during this operation. Please reload and retry.");
  }
}

async function updateRecruitmentDb<T>(
  change: (db: RecruitmentDatabaseSchema, client: PoolClient) => T | Promise<T>,
): Promise<T> {
  const pool = await getRecruitmentPool();
  const client = await pool.connect();
  try {
    await client.query("BEGIN");
    const { rows: [row] } = await client.query<{ data: RecruitmentDatabaseSchema }>(
      "SELECT data FROM recruitment_state WHERE id = 1 FOR UPDATE",
    );
    const result = await change(row.data, client);
    await client.query("UPDATE recruitment_state SET data = $1, revision = revision + 1 WHERE id = 1", [row.data]);
    await client.query("COMMIT");
    return result;
  } catch (error) {
    await client.query("ROLLBACK");
    throw error;
  } finally {
    client.release();
  }
}

export class RecruitmentSubmissionError extends Error {
  constructor(message: string, readonly status: number) {
    super(message);
  }
}

export async function insertApplication(
  application: StoredApplication,
  resume: Buffer,
  jobUpdatedAt: string | undefined,
  audit: AuditEntry,
) {
  return updateRecruitmentDb(async (db, client) => {
    if (application.jobSlug) {
      const job = db.positions.find((item) => item.slug === application.jobSlug);
      if (!job?.isPublished || publicJob(job).recruitmentStatus === "CLOSED") {
        throw new RecruitmentSubmissionError("This position is no longer accepting applications.", 409);
      }
      if (job.departmentSlug !== application.preferredDepartmentSlug || job.updatedAt !== jobUpdatedAt) {
        throw new RecruitmentSubmissionError("The position changed. Please reload and try again.", 409);
      }
    }
    const existing = db.applications.find((item) => (
      !item.isArchived &&
      item.pipelineStatus !== "REJECTED" &&
      item.email.toLowerCase() === application.email &&
      (application.isTalentPoolGeneral
        ? item.isTalentPoolGeneral && item.preferredDepartmentSlug === application.preferredDepartmentSlug
        : !item.isTalentPoolGeneral && item.jobSlug === application.jobSlug)
    ));
    if (existing) return false;
    if (db.applications.some((item) => item.referenceId === application.referenceId)) {
      throw new RecruitmentSubmissionError("Please retry to generate a new application reference.", 503);
    }
    await client.query(
      "INSERT INTO recruitment_resumes (name, content) VALUES ($1, $2)",
      [application.documents[0].storedFileName, resume],
    );
    db.applications.unshift(application);
    appendAuditLog(db, audit);
    return true;
  });
}

export function calculateActiveVacanciesCount(positions: StoredJobPosition[]): number {
  const activePositions = positions.filter(
    (p) =>
      p.isPublished &&
      publicJob(p).recruitmentStatus === "ACTIVELY_HIRING" &&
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

function publicJob(job: StoredJobPosition): StoredJobPosition {
  return isApplicationDeadlinePassed(job.applicationDeadline)
    ? { ...job, recruitmentStatus: "CLOSED", approvedVacancies: 0 }
    : job;
}

export async function getPublicCareersPayload() {
  const db = await readRecruitmentDb();
  const publishedPositions = db.positions
    .filter((p) => p.isPublished)
    .map(publicJob)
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

export async function getPublicJobBySlug(slug: string): Promise<StoredJobPosition | undefined> {
  const db = await readRecruitmentDb();
  const job = db.positions.find((p) => p.slug === slug && p.isPublished);
  return job ? publicJob(job) : undefined;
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

function hashSessionToken(token: string) {
  return crypto.createHash("sha256").update(token).digest("hex");
}

export async function createAdminSession(user: {
  id: string;
  email: string;
  name: string;
  role: AdminRole;
  departmentSlug: string | null;
}): Promise<AuthenticatedAdminSession> {
  const token = crypto.randomBytes(32).toString("hex");
  const data = {
    userId: user.id,
    email: user.email,
    name: user.name,
    role: user.role,
    departmentSlug: user.departmentSlug,
    expiresAt: Date.now() + 8 * 60 * 60 * 1000,
  };
  const pool = await getRecruitmentPool();
  await pool.query("DELETE FROM recruitment_sessions WHERE expires_at <= now()");
  await pool.query(
    "INSERT INTO recruitment_sessions VALUES ($1, $2, $3)",
    [hashSessionToken(token), data, new Date(data.expiresAt)],
  );
  return { ...data, token };
}

export async function verifyAdminSessionFromRequest(
  request: Request
): Promise<AuthenticatedAdminSession | null> {
  const authHeader = request.headers.get("authorization") || "";
  if (!authHeader.toLowerCase().startsWith("bearer ")) return null;

  const token = authHeader.slice(7).trim();
  if (!token) return null;

  const pool = await getRecruitmentPool();
  const { rows } = await pool.query<{ data: Omit<AuthenticatedAdminSession, "token"> }>(
    `SELECT sessions.data
     FROM recruitment_sessions AS sessions
     WHERE token_hash = $1 AND expires_at > now() AND (
       sessions.data->>'userId' = 'env-founder-admin' OR EXISTS (
         SELECT 1 FROM recruitment_state AS state,
         LATERAL jsonb_array_elements(state.data->'adminUsers') AS admin_user
         WHERE state.id = 1 AND admin_user->>'id' = sessions.data->>'userId'
         AND admin_user->>'isActive' = 'true'
       )
     )`,
    [hashSessionToken(token)],
  );
  return rows[0] ? { ...rows[0].data, token } : null;
}

export async function revokeAdminSession(token: string): Promise<void> {
  const pool = await getRecruitmentPool();
  await pool.query("DELETE FROM recruitment_sessions WHERE token_hash = $1", [hashSessionToken(token)]);
}

export async function toggleAdminActive(userId: string, actor: AuthenticatedAdminSession) {
  return updateRecruitmentDb(async (db, client) => {
    const user = db.adminUsers.find((item) => item.id === userId);
    if (!user) return null;

    user.isActive = !user.isActive;
    user.updatedAt = new Date().toISOString();
    if (!user.isActive) {
      await client.query("DELETE FROM recruitment_sessions WHERE data->>'userId' = $1", [userId]);
    }
    appendAuditLog(db, {
      actorEmail: actor.email,
      actorName: actor.name,
      actorRole: actor.role,
      action: user.isActive ? "ADMIN_USER_ENABLED" : "ADMIN_USER_DISABLED",
      entityType: "ADMIN_USER",
      entityId: user.id,
      summary: `${user.isActive ? "Enabled" : "Disabled"} ${user.role} account for ${user.name} (${user.email}).`,
    });
    return db.adminUsers;
  });
}

type AuditEntry = Omit<StoredAuditLog, "id" | "createdAt">;

function appendAuditLog(db: RecruitmentDatabaseSchema, entry: AuditEntry): void {
  db.auditLogs.unshift({
    ...entry,
    id: `audit-${crypto.randomUUID()}`,
    createdAt: new Date().toISOString(),
  });
  db.auditLogs.length = Math.min(db.auditLogs.length, 500);
}

export async function recordAuditLog(entry: AuditEntry): Promise<void> {
  await updateRecruitmentDb((db) => appendAuditLog(db, entry));
}

// =========================================================
// Rate Limiting & File Confinement Validation
// =========================================================

export async function consumeRequestLimit(
  scope: string,
  max: number,
  windowSeconds: number,
  identity = "",
): Promise<boolean> {
  const pool = await getRecruitmentPool();
  const key = crypto.createHash("sha256").update(`${scope}:${identity}`).digest("hex");
  const { rows: [row] } = await pool.query<{ attempts: number }>(
    `INSERT INTO recruitment_rate_limits (key, attempts, expires_at)
     VALUES ($1, 1, now() + make_interval(secs => $2))
     ON CONFLICT (key) DO UPDATE SET
       attempts = CASE WHEN recruitment_rate_limits.expires_at <= now() THEN 1
         ELSE least(recruitment_rate_limits.attempts + 1, $3 + 1) END,
       expires_at = CASE WHEN recruitment_rate_limits.expires_at <= now()
         THEN excluded.expires_at ELSE recruitment_rate_limits.expires_at END
     RETURNING attempts`,
    [key, windowSeconds, max],
  );
  return row.attempts <= max;
}

export function trustedClientIdentifier(request: Request): string | null {
  const header = process.env.TRUSTED_CLIENT_IP_HEADER;
  return header ? request.headers.get(header)?.split(",")[0].trim().slice(0, 128) || null : null;
}

export function validateResumeBuffer(
  fileName: string,
  mimeType: string,
  buffer: Buffer
): { valid: boolean; error?: string; detectedType?: "pdf" | "docx" } {
  if (buffer.byteLength === 0) {
    return { valid: false, error: "Uploaded resume file is empty." };
  }
  if (buffer.byteLength > MAX_RESUME_BYTES) {
    return {
      valid: false,
      error: "Resume exceeds the maximum allowed file size of 4 MiB.",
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

function isResumeFileName(name: string) {
  return /^cv-[a-f0-9-]+\.(pdf|docx)$/i.test(name);
}

export async function readPrivateResumeFile(storedFileName: string): Promise<Buffer | null> {
  if (!isResumeFileName(storedFileName)) return null;
  const pool = await getRecruitmentPool();
  const { rows } = await pool.query<{ content: Buffer }>(
    "SELECT content FROM recruitment_resumes WHERE name = $1",
    [storedFileName],
  );
  return rows[0]?.content ?? null;
}

function isExpired(app: StoredApplication, now: number): boolean {
  return Date.parse(app.retentionExpiresAt) <= now;
}

export async function purgeExpiredApplications(): Promise<number> {
  const now = Date.now();
  return updateRecruitmentDb(async (db, client) => {
    await client.query("DELETE FROM recruitment_rate_limits WHERE expires_at <= now()");
    const expired = db.applications.filter((app) => isExpired(app, now));
    if (!expired.length) return 0;

    const documents = expired.flatMap((app) => app.documents);
    await client.query(
      "DELETE FROM recruitment_resumes WHERE name = ANY($1::text[])",
      [documents.map((doc) => doc.storedFileName)],
    );
    const expiredEntities = new Set([
      ...expired.map((app) => app.id),
      ...documents.map((doc) => doc.id),
    ]);
    db.applications = db.applications.filter((app) => !expiredEntities.has(app.id));
    db.auditLogs = db.auditLogs.filter((entry) => !expiredEntities.has(entry.entityId));
    return expired.length;
  });
}

export async function deleteApplication(id: string, actor: AuthenticatedAdminSession) {
  await updateRecruitmentDb(async (db, client) => {
    const index = db.applications.findIndex((app) => app.id === id);
    if (index < 0) return;
    const [app] = db.applications.splice(index, 1);
    await client.query(
      "DELETE FROM recruitment_resumes WHERE name = ANY($1::text[])",
      [app.documents.map((doc) => doc.storedFileName)],
    );
    const erasedEntities = new Set([id, ...app.documents.map((doc) => doc.id)]);
    db.auditLogs = db.auditLogs.filter((entry) => !erasedEntities.has(entry.entityId));
    appendAuditLog(db, {
      actorEmail: actor.email,
      actorName: actor.name,
      actorRole: actor.role,
      action: "APPLICATION_PERMANENTLY_DELETED",
      entityType: "JOB_APPLICATION",
      entityId: id,
      summary: `Permanently purged application ${app.referenceId} and its private files.`,
    });
  });
}

export async function activateProposedPhase(
  phaseId: ProposedPhaseId,
  mode: "ACTIVATE" | "REVERT_TO_TALENT_POOL",
  actor: { email: string; name: string; role: string }
): Promise<StoredJobPosition[]> {
  const db = await readRecruitmentDb();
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

  await persistRecruitmentDb(db);
  await recordAuditLog({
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
