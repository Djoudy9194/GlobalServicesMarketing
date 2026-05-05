import { appendActivity } from "@/lib/services/activities";
import { createServiceRoleClient } from "@/lib/supabase/server";

export async function scheduleDefaultFollowUp(input: { leadId: string; status: string }) {
  const supabase = createServiceRoleClient();
  const dueAt = new Date(Date.now() + (input.status === "hot" ? 12 : 36) * 60 * 60 * 1000).toISOString();

  const { error } = await supabase.from("lead_follow_ups").insert({
    lead_id: input.leadId,
    due_at: dueAt,
    status: "pending",
    attempts: 0,
  });

  if (error) {
    throw new Error(`Unable to schedule follow-up: ${error.message}`);
  }

  await appendActivity({
    leadId: input.leadId,
    type: "follow_up_scheduled",
    description: `Primer seguimiento programado para ${dueAt}.`,
  });
}

export async function listPendingFollowUps(limit = 10) {
  const supabase = createServiceRoleClient();
  const { data, error } = await supabase
    .from("leads")
    .select("id, full_name, company_name, next_follow_up_at")
    .not("next_follow_up_at", "is", null)
    .order("next_follow_up_at", { ascending: true })
    .limit(limit);

  if (error) {
    throw new Error(`Unable to load pending follow-ups: ${error.message}`);
  }

  return data || [];
}

export async function runFollowUpWorker() {
  const supabase = createServiceRoleClient();
  const now = new Date().toISOString();

  const { data, error } = await supabase
    .from("lead_follow_ups")
    .select("id, lead_id, due_at, attempts")
    .eq("status", "pending")
    .lte("due_at", now)
    .order("due_at", { ascending: true })
    .limit(25);

  if (error) {
    throw new Error(`Unable to load follow-ups: ${error.message}`);
  }

  let processed = 0;

  for (const row of data || []) {
    const nextDueAt = new Date(Date.now() + 48 * 60 * 60 * 1000).toISOString();

    const { error: completeError } = await supabase
      .from("lead_follow_ups")
      .update({
        status: "completed",
        attempts: (row.attempts || 0) + 1,
        completed_at: now,
      })
      .eq("id", row.id)
      .eq("status", "pending");

    if (completeError) {
      continue;
    }

    await supabase.from("lead_follow_ups").insert({
      lead_id: row.lead_id,
      due_at: nextDueAt,
      status: "pending",
      attempts: 0,
    });
    await supabase.from("leads").update({ next_follow_up_at: nextDueAt, last_activity_at: now }).eq("id", row.lead_id);
    await appendActivity({
      leadId: row.lead_id,
      type: "follow_up_run",
      description: "Seguimiento automático ejecutado y siguiente contacto reprogramado.",
      metadata: { followUpId: row.id, nextDueAt },
    });
    processed += 1;
  }

  return { processed, ranAt: now };
}