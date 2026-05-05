import { NextResponse } from "next/server";
import { requireAdminRoute } from "@/lib/auth";
import { runFollowUpWorker } from "@/lib/services/follow-ups";

export async function POST() {
  const admin = await requireAdminRoute();
  if (!admin.authorized) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const result = await runFollowUpWorker();
  return NextResponse.json(result, { status: 200 });
}