import { NextResponse } from "next/server";
import { requireAdminRoute } from "@/lib/auth";
import { appendActivity, listActivitiesByLead } from "@/lib/services/activities";
import { activitySchema } from "@/lib/schemas/crm";

export async function GET(request: Request) {
  const admin = await requireAdminRoute();
  if (!admin.authorized) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const leadId = new URL(request.url).searchParams.get("leadId");
  if (!leadId) {
    return NextResponse.json({ error: "leadId is required" }, { status: 400 });
  }

  const items = await listActivitiesByLead(leadId);
  return NextResponse.json({ activities: items }, { status: 200 });
}

export async function POST(request: Request) {
  const admin = await requireAdminRoute();
  if (!admin.authorized) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const payload = await request.json().catch(() => null);
  const parsed = activitySchema.safeParse(payload);

  if (!parsed.success) {
    return NextResponse.json({ error: "Payload inválido", issues: parsed.error.flatten() }, { status: 400 });
  }

  await appendActivity({
    leadId: parsed.data.leadId,
    type: parsed.data.type as never,
    description: parsed.data.description,
    actorName: parsed.data.actorName,
    metadata: parsed.data.metadata,
  });

  return NextResponse.json({ success: true }, { status: 201 });
}