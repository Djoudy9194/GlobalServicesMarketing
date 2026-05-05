import { createServiceRoleClient } from "@/lib/supabase/server";
import type { ActivityType } from "@/lib/types/crm";

export async function appendActivity(input: {
  leadId: string;
  type: ActivityType;
  description: string;
  actorName?: string;
  metadata?: Record<string, unknown>;
}) {
  const supabase = createServiceRoleClient();

  const { error } = await supabase.from("lead_activities").insert({
    lead_id: input.leadId,
    type: input.type,
    description: input.description,
    actor_name: input.actorName || "Sistema CRM",
    metadata: input.metadata || null,
  });

  if (error) {
    throw new Error(`Unable to append activity: ${error.message}`);
  }
}

export async function listActivitiesByLead(leadId: string) {
  const supabase = createServiceRoleClient();
  const { data, error } = await supabase
    .from("lead_activities")
    .select("id, lead_id, type, description, actor_name, metadata, created_at")
    .eq("lead_id", leadId)
    .order("created_at", { ascending: false });

  if (error) {
    throw new Error(`Unable to load activities: ${error.message}`);
  }

  return data || [];
}