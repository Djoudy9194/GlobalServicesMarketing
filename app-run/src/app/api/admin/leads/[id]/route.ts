import { NextResponse } from "next/server";
import { requireAdminRoute } from "@/lib/auth";
import { appendActivity } from "@/lib/services/activities";
import { leadPatchSchema } from "@/lib/schemas/crm";
import { createServiceRoleClient } from "@/lib/supabase/server";

export async function GET(_: Request, context: { params: Promise<{ id: string }> }) {
  const admin = await requireAdminRoute();
  if (!admin.authorized) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { id } = await context.params;
  const supabase = createServiceRoleClient();
  const { data, error } = await supabase.from("leads").select("*").eq("id", id).single();

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 404 });
  }

  return NextResponse.json({ lead: data }, { status: 200 });
}

export async function PATCH(request: Request, context: { params: Promise<{ id: string }> }) {
  const admin = await requireAdminRoute();
  if (!admin.authorized) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { id } = await context.params;
  const payload = await request.json().catch(() => null);
  const parsed = leadPatchSchema.safeParse(payload);

  if (!parsed.success) {
    return NextResponse.json({ error: "Payload inválido", issues: parsed.error.flatten() }, { status: 400 });
  }

  const supabase = createServiceRoleClient();
  const patch = {
    ...parsed.data,
    last_activity_at: new Date().toISOString(),
  };

  const { data, error } = await supabase.from("leads").update(patch).eq("id", id).select("*").single();
  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  await appendActivity({
    leadId: id,
    type: "status_changed",
    description: `Lead actualizado por ${admin.user.email || "admin"}.`,
    actorName: admin.user.email || "admin",
    metadata: patch,
  });

  return NextResponse.json({ lead: data }, { status: 200 });
}