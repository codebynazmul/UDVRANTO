import crypto from "node:crypto";
import { NextResponse } from "next/server";

import {
  createAdminSession,
  getAdminAuthStatus,
  hashPasswordScrypt,
  persistRecruitmentDb,
  readRecruitmentDb,
  recordAuditLog,
  revokeAdminSession,
  verifyAdminSessionFromRequest,
  verifyPasswordScrypt,
} from "@/lib/recruitment-store";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  const status = getAdminAuthStatus();
  const currentSession = verifyAdminSessionFromRequest(request);

  return NextResponse.json({
    ok: true,
    ...status,
    authenticated: Boolean(currentSession),
    session: currentSession
      ? {
          email: currentSession.email,
          name: currentSession.name,
          role: currentSession.role,
          departmentSlug: currentSession.departmentSlug,
          expiresAt: currentSession.expiresAt,
        }
      : null,
  });
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const action = String(body.action || "").trim();

    if (action === "logout") {
      const authHeader = request.headers.get("authorization") || "";
      if (authHeader.toLowerCase().startsWith("bearer ")) {
        const token = authHeader.slice(7).trim();
        revokeAdminSession(token);
      }
      return NextResponse.json({ ok: true });
    }

    if (action === "claim") {
      const status = getAdminAuthStatus();
      if (!status.requiresFirstRunSetup) {
        return NextResponse.json(
          {
            ok: false,
            error:
              "First-run administrator setup has already been completed. Please sign in with your administrator credentials.",
          },
          { status: 403 }
        );
      }

      const name = String(body.name || "").trim() || "UDVRANTO Founder";
      const email = String(body.email || "")
        .trim()
        .toLowerCase();
      const password = String(body.password || "");

      if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
        return NextResponse.json(
          { ok: false, error: "Please enter a valid administrator email address." },
          { status: 400 }
        );
      }

      if (!password || password.length < 8) {
        return NextResponse.json(
          {
            ok: false,
            error: "Administrator password must be at least 8 characters long.",
          },
          { status: 400 }
        );
      }

      const { hash, salt } = hashPasswordScrypt(password);
      const db = readRecruitmentDb();
      const now = new Date().toISOString();
      const newAdmin = {
        id: `admin-${crypto.randomUUID()}`,
        email,
        name,
        role: "FOUNDER" as const,
        departmentSlug: null,
        passwordHash: hash,
        passwordSalt: salt,
        isActive: true,
        lastLoginAt: now,
        createdAt: now,
        updatedAt: now,
      };

      db.adminUsers.push(newAdmin);
      persistRecruitmentDb(db);

      recordAuditLog({
        actorEmail: email,
        actorName: name,
        actorRole: "FOUNDER",
        action: "FIRST_RUN_ADMIN_CLAIMED",
        entityType: "ADMIN_USER",
        entityId: newAdmin.id,
        summary: `Initialized first-run Founder recruitment administrator account (${email}).`,
      });

      const session = createAdminSession({
        id: newAdmin.id,
        email: newAdmin.email,
        name: newAdmin.name,
        role: newAdmin.role,
        departmentSlug: null,
      });

      return NextResponse.json({
        ok: true,
        token: session.token,
        user: {
          email: session.email,
          name: session.name,
          role: session.role,
          departmentSlug: session.departmentSlug,
        },
      });
    }

    if (action === "login") {
      const emailInput = String(body.email || "")
        .trim()
        .toLowerCase();
      const passwordInput = String(body.password || "");

      if (!passwordInput) {
        return NextResponse.json(
          { ok: false, error: "Please enter your password." },
          { status: 400 }
        );
      }

      const envPassword = (process.env.RECRUITMENT_ADMIN_PASSWORD || "").trim();
      const envEmail = (
        process.env.RECRUITMENT_ADMIN_EMAIL || "founder@udvranto.com"
      )
        .trim()
        .toLowerCase();

      // 1. Check environment-configured Founder account first (timing-safe comparison)
      if (envPassword.length > 0) {
        const inputHash = crypto
          .createHash("sha256")
          .update(passwordInput)
          .digest();
        const envHash = crypto
          .createHash("sha256")
          .update(envPassword)
          .digest();
        const passwordMatchesEnv = crypto.timingSafeEqual(inputHash, envHash);
        const emailMatchesEnv = !emailInput || emailInput === envEmail;

        if (passwordMatchesEnv && emailMatchesEnv) {
          const session = createAdminSession({
            id: "env-founder-admin",
            email: envEmail,
            name: "Founder / Super Admin",
            role: "FOUNDER",
            departmentSlug: null,
          });

          recordAuditLog({
            actorEmail: envEmail,
            actorName: "Founder / Super Admin",
            actorRole: "FOUNDER",
            action: "ADMIN_LOGIN",
            entityType: "SESSION",
            entityId: "env-founder-admin",
            summary: "Signed in via environment-configured Founder credentials.",
          });

          return NextResponse.json({
            ok: true,
            token: session.token,
            user: {
              email: session.email,
              name: session.name,
              role: session.role,
              departmentSlug: session.departmentSlug,
            },
          });
        }
      }

      // 2. Check database-stored RBAC accounts (FOUNDER, HR_ADMIN, DEPARTMENT_LEAD)
      const db = readRecruitmentDb();
      const matchedUser = db.adminUsers.find(
        (u) =>
          u.isActive &&
          (emailInput ? u.email.toLowerCase() === emailInput : u.role === "FOUNDER")
      );

      if (
        matchedUser &&
        verifyPasswordScrypt(
          passwordInput,
          matchedUser.passwordHash,
          matchedUser.passwordSalt
        )
      ) {
        matchedUser.lastLoginAt = new Date().toISOString();
        persistRecruitmentDb(db);

        const session = createAdminSession({
          id: matchedUser.id,
          email: matchedUser.email,
          name: matchedUser.name,
          role: matchedUser.role,
          departmentSlug: matchedUser.departmentSlug,
        });

        recordAuditLog({
          actorEmail: matchedUser.email,
          actorName: matchedUser.name,
          actorRole: matchedUser.role,
          action: "ADMIN_LOGIN",
          entityType: "ADMIN_USER",
          entityId: matchedUser.id,
          summary: `${matchedUser.name} (${matchedUser.role}) signed in to Recruitment Admin.`,
        });

        return NextResponse.json({
          ok: true,
          token: session.token,
          user: {
            email: session.email,
            name: session.name,
            role: session.role,
            departmentSlug: session.departmentSlug,
          },
        });
      }

      return NextResponse.json(
        { ok: false, error: "Invalid administrator email or password." },
        { status: 401 }
      );
    }

    return NextResponse.json(
      { ok: false, error: "Unsupported authentication action." },
      { status: 400 }
    );
  } catch (err) {
    console.error("[api/recruitment/admin/auth] Error:", err);
    return NextResponse.json(
      { ok: false, error: "Authentication service error." },
      { status: 500 }
    );
  }
}
