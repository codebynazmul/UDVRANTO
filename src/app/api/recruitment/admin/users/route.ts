import crypto from "node:crypto";
import { NextResponse } from "next/server";

import type { AdminRole } from "@/data/careers-seed";
import {
  hashPasswordScrypt,
  persistRecruitmentDb,
  readRecruitmentDb,
  recordAuditLog,
  verifyAdminSessionFromRequest,
} from "@/lib/recruitment-store";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const ALLOWED_ROLES: AdminRole[] = ["FOUNDER", "HR_ADMIN", "DEPARTMENT_LEAD"];

export async function POST(request: Request) {
  const session = await verifyAdminSessionFromRequest(request);
  if (!session) {
    return NextResponse.json(
      { ok: false, error: "Unauthorized." },
      { status: 401 }
    );
  }

  if (session.role !== "FOUNDER") {
    return NextResponse.json(
      {
        ok: false,
        error:
          "Access denied. Only Founder / Super Admin can manage recruitment team roles.",
      },
      { status: 403 }
    );
  }

  try {
    const body = await request.json();
    const action = String(body.action || "").trim();
    const db = await readRecruitmentDb();

    if (action === "create_user") {
      const name = String(body.name || "").trim();
      const email = String(body.email || "")
        .trim()
        .toLowerCase();
      const password = String(body.password || "");
      const role = String(body.role || "HR_ADMIN") as AdminRole;
      const departmentSlug =
        role === "DEPARTMENT_LEAD"
          ? String(body.departmentSlug || "").trim() || null
          : null;

      if (!name || name.length < 2) {
        return NextResponse.json(
          { ok: false, error: "Please enter the reviewer's full name." },
          { status: 400 }
        );
      }
      if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
        return NextResponse.json(
          { ok: false, error: "Please enter a valid email address." },
          { status: 400 }
        );
      }
      if (!password || password.length < 8) {
        return NextResponse.json(
          {
            ok: false,
            error: "Password must be at least 8 characters long.",
          },
          { status: 400 }
        );
      }
      if (!ALLOWED_ROLES.includes(role)) {
        return NextResponse.json(
          { ok: false, error: "Invalid administrator role." },
          { status: 400 }
        );
      }
      if (role === "DEPARTMENT_LEAD" && !departmentSlug) {
        return NextResponse.json(
          {
            ok: false,
            error: "Please assign a department for a Department Lead account.",
          },
          { status: 400 }
        );
      }

      if (db.adminUsers.some((u) => u.email.toLowerCase() === email)) {
        return NextResponse.json(
          {
            ok: false,
            error: "An administrator account with this email already exists.",
          },
          { status: 409 }
        );
      }

      const { hash, salt } = hashPasswordScrypt(password);
      const now = new Date().toISOString();
      const newUser = {
        id: `admin-${crypto.randomUUID()}`,
        email,
        name,
        role,
        departmentSlug,
        passwordHash: hash,
        passwordSalt: salt,
        isActive: true,
        lastLoginAt: null,
        createdAt: now,
        updatedAt: now,
      };

      db.adminUsers.push(newUser);
      await persistRecruitmentDb(db);

      await recordAuditLog({
        actorEmail: session.email,
        actorName: session.name,
        actorRole: session.role,
        action: "ADMIN_USER_CREATED",
        entityType: "ADMIN_USER",
        entityId: newUser.id,
        summary: `Created ${role} account for ${name} (${email}).`,
      });

      return NextResponse.json({
        ok: true,
        adminUsers: db.adminUsers.map((u) => ({
          id: u.id,
          email: u.email,
          name: u.name,
          role: u.role,
          departmentSlug: u.departmentSlug,
          isActive: u.isActive,
          lastLoginAt: u.lastLoginAt,
          createdAt: u.createdAt,
        })),
      });
    }

    if (action === "toggle_active") {
      const userId = String(body.userId || "").trim();
      const targetUser = db.adminUsers.find((u) => u.id === userId);
      if (!targetUser) {
        return NextResponse.json(
          { ok: false, error: "Administrator account not found." },
          { status: 404 }
        );
      }

      targetUser.isActive = !targetUser.isActive;
      targetUser.updatedAt = new Date().toISOString();
      await persistRecruitmentDb(db);

      await recordAuditLog({
        actorEmail: session.email,
        actorName: session.name,
        actorRole: session.role,
        action: targetUser.isActive
          ? "ADMIN_USER_ENABLED"
          : "ADMIN_USER_DISABLED",
        entityType: "ADMIN_USER",
        entityId: targetUser.id,
        summary: `${targetUser.isActive ? "Enabled" : "Disabled"} ${
          targetUser.role
        } account for ${targetUser.name} (${targetUser.email}).`,
      });

      return NextResponse.json({
        ok: true,
        adminUsers: db.adminUsers.map((u) => ({
          id: u.id,
          email: u.email,
          name: u.name,
          role: u.role,
          departmentSlug: u.departmentSlug,
          isActive: u.isActive,
          lastLoginAt: u.lastLoginAt,
          createdAt: u.createdAt,
        })),
      });
    }

    return NextResponse.json(
      { ok: false, error: "Unsupported team user action." },
      { status: 400 }
    );
  } catch (err) {
    console.error("[api/recruitment/admin/users] Error:", err);
    return NextResponse.json(
      { ok: false, error: "Failed to manage administrator user." },
      { status: 500 }
    );
  }
}
