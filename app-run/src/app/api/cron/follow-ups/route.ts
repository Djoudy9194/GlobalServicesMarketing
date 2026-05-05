import { NextResponse } from "next/server";
import { getCronSecret } from "@/lib/env";
import { runFollowUpWorker } from "@/lib/services/follow-ups";

function isAuthorized(request: Request) {
  const authHeader = request.headers.get("authorization");
  const token = authHeader?.replace("Bearer ", "") || "";
  return token === getCronSecret();
}

export async function GET(request: Request) {
  if (!isAuthorized(request)) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const result = await runFollowUpWorker();
  return NextResponse.json(result, { status: 200 });
}