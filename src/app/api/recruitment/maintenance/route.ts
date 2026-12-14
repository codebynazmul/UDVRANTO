import { createHash, timingSafeEqual } from "node:crypto";
import { purgeExpiredApplications } from "@/lib/recruitment-store";

export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  const secret = process.env.CRON_SECRET;
  const authorization = request.headers.get("authorization") ?? "";
  const digest = (value: string) => createHash("sha256").update(value).digest();
  if (!secret || !timingSafeEqual(digest(authorization), digest(`Bearer ${secret}`))) {
    return Response.json({ ok: false }, { status: 401 });
  }
  return Response.json({ ok: true, purged: await purgeExpiredApplications() });
}
