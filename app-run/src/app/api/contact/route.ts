import { NextResponse } from "next/server";
import { appendActivity } from "@/lib/services/activities";
import { selectAssignee } from "@/lib/services/assignment";
import { scheduleDefaultFollowUp } from "@/lib/services/follow-ups";
import { derivePriority, recalculatePriorityScore } from "@/lib/services/priority";
import { contactSchema } from "@/lib/schemas/crm";
import { createServiceRoleClient } from "@/lib/supabase/server";

export async function POST(request: Request) {
  const body = await request.json().catch(() => null);
  const parsed = contactSchema.safeParse(body);

  if (!parsed.success) {
    return NextResponse.json({ error: "Payload inválido", issues: parsed.error.flatten() }, { status: 400 });
  }

  const supabase = createServiceRoleClient();
  const payload = parsed.data;
  const priorityScore = recalculatePriorityScore({
    monthly_budget: payload.monthlyBudget,
    timeline: payload.timeline,
    website: payload.website || null,
    primary_goal: payload.primaryGoal,
    current_problem: payload.currentProblem,
    source: payload.source || "contact_form",
  });
  const priorityData = derivePriority(priorityScore);

  const { data, error } = await supabase
    .from("leads")
    .insert({
      full_name: payload.fullName,
      company_name: payload.company || null,
      work_email: payload.workEmail,
      phone: payload.phone || null,
      website: payload.website || null,
      business_type: payload.businessType,
      monthly_budget: payload.monthlyBudget,
      primary_goal: payload.primaryGoal,
      current_problem: payload.currentProblem,
      timeline: payload.timeline,
      source: payload.source || "contact_form",
      status: "new",
      pipeline_stage: "inbox",
      priority: priorityData.priority,
      priority_score: priorityScore,
      score_band: priorityData.band,
      estimated_value: priorityScore >= 60 ? 7500 : priorityScore >= 35 ? 3500 : 1200,
      assigned_to: selectAssignee(payload.workEmail),
      last_activity_at: new Date().toISOString(),
    })
    .select("id")
    .single();

  if (error || !data) {
    return NextResponse.json({ error: error?.message || "No se pudo crear el lead" }, { status: 500 });
  }

  await appendActivity({
    leadId: data.id,
    type: "contact_submitted",
    description: "Lead creado desde el formulario público de contacto.",
    metadata: { priorityScore, scoreBand: priorityData.band },
  });

  await scheduleDefaultFollowUp({ leadId: data.id, status: priorityData.band });

  return NextResponse.json(
    {
      success: true,
      leadId: data.id,
      priorityScore,
      priority: priorityData.priority,
      status: priorityData.band,
      message: "Solicitud enviada. El lead ha quedado registrado y priorizado.",
    },
    { status: 201 },
  );
}