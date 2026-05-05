import { NextResponse } from "next/server";
import { requireAdminRoute } from "@/lib/auth";
import { appendActivity } from "@/lib/services/activities";
import { noteSchema } from "@/lib/schemas/crm";
import { createServiceRoleClient } from "@/lib/supabase/server";

export async function GET(request: Request) {
  const admin = await requireAdminRoute();
  if (!admin.authorized) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const leadId = new URL(request.url).searchParams.get("leadId");
  if (!leadId) {
    return NextResponse.json({ error: "leadId is required" }, { status: 400 });
  }

  const supabase = createServiceRoleClient();
  const { data, error } = await supabase
    .from("lead_notes")
    .select("id, lead_id, body, author_name, created_at")
    .eq("lead_id", leadId)
    .order("created_at", { ascending: false });

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json({ notes: data || [] }, { status: 200 });
}

export async function POST(request: Request) {
  const admin = await requireAdminRoute();
  if (!admin.authorized) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const payload = await request.json().catch(() => null);
  const parsed = noteSchema.safeParse(payload);

  if (!parsed.success) {
    return NextResponse.json({ error: "Payload inválido", issues: parsed.error.flatten() }, { status: 400 });
  }

  const supabase = createServiceRoleClient();
  const { data, error } = await supabase
    .from("lead_notes")
    .insert({
      lead_id: parsed.data.leadId,
      body: parsed.data.body,
      author_name: parsed.data.authorName,
    })
    .select("id, lead_id, body, author_name, created_at")
    .single();

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  await appendActivity({
    leadId: parsed.data.leadId,
    type: "note_added",
    description: "Nueva nota agregada al lead.",
    actorName: parsed.data.authorName,
  });

  return NextResponse.json({ note: data }, { status: 201 });
}