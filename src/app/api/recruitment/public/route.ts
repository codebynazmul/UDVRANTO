import { NextResponse } from "next/server";

import { getPublicCareersPayload } from "@/lib/recruitment-store";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const payload = await getPublicCareersPayload();
    return NextResponse.json({
      ok: true,
      ...payload,
    });
  } catch (err) {
    console.error("[api/recruitment/public] Error:", err);
    return NextResponse.json(
      { ok: false, error: "Unable to load recruitment positions." },
      { status: 500 }
    );
  }
}
