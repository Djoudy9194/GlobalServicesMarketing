import { computeSlaHealth } from "@/lib/services/sla";
import { createServiceRoleClient } from "@/lib/supabase/server";

type LeadQueryOptions = {
  page?: number;
  pageSize?: number;
  q?: string;
  status?: string;
  stage?: string;
  sort?: "created_at_desc" | "priority_desc" | "value_desc";
};

export async function getDashboardSummary() {
  const supabase = createServiceRoleClient();

  const [{ data: leads, error: leadsError }, { data: activities, error: activitiesError }] = await Promise.all([
    supabase.from("leads").select("id, status, pipeline_stage, priority, estimated_value, next_follow_up_at, full_name, company_name"),
    supabase
      .from("lead_activities")
      .select("id, lead_id, type, description, actor_name, created_at")
      .order("created_at", { ascending: false })
      .limit(8),
  ]);

  if (leadsError) throw new Error(`Unable to load dashboard leads: ${leadsError.message}`);
  if (activitiesError) throw new Error(`Unable to load dashboard activities: ${activitiesError.message}`);

  const safeLeads = leads || [];
  const dueSoon = safeLeads.filter((lead) => computeSlaHealth(lead.next_follow_up_at) === "due_soon").length;
  const overdue = safeLeads.filter((lead) => computeSlaHealth(lead.next_follow_up_at) === "overdue").length;

  return {
    kpis: {
      totalLeads: safeLeads.length,
      highPriorityLeads: safeLeads.filter((lead) => ["high", "urgent"].includes(lead.priority)).length,
      dueFollowUps: dueSoon,
      overdueFollowUps: overdue,
      estimatedPipelineValue: safeLeads.reduce((sum, lead) => sum + Number(lead.estimated_value || 0), 0),
    },
    leadsByStage: countBy(safeLeads, "pipeline_stage"),
    leadsByStatus: countBy(safeLeads, "status"),
    followUps: safeLeads
      .filter((lead) => lead.next_follow_up_at)
      .sort((left, right) => new Date(left.next_follow_up_at || 0).getTime() - new Date(right.next_follow_up_at || 0).getTime())
      .slice(0, 6),
    recentActivities: activities || [],
  };
}

export async function getLeadsList(options: LeadQueryOptions) {
  const supabase = createServiceRoleClient();
  const page = options.page || 1;
  const pageSize = options.pageSize || 12;
  const rangeFrom = (page - 1) * pageSize;
  const rangeTo = rangeFrom + pageSize - 1;

  let query = supabase.from("leads").select("*", { count: "exact" });

  if (options.q) {
    query = query.or(`full_name.ilike.%${options.q}%,company_name.ilike.%${options.q}%,work_email.ilike.%${options.q}%`);
  }

  if (options.status) {
    query = query.eq("status", options.status);
  }

  if (options.stage) {
    query = query.eq("pipeline_stage", options.stage);
  }

  if (options.sort === "priority_desc") {
    query = query.order("priority_score", { ascending: false });
  } else if (options.sort === "value_desc") {
    query = query.order("estimated_value", { ascending: false });
  } else {
    query = query.order("created_at", { ascending: false });
  }

  const { data, error, count } = await query.range(rangeFrom, rangeTo);

  if (error) {
    throw new Error(`Unable to load leads: ${error.message}`);
  }

  return {
    items: data || [],
    total: count || 0,
    page,
    pageSize,
    totalPages: Math.max(1, Math.ceil((count || 0) / pageSize)),
  };
}

export async function getLeadDetail(leadId: string) {
  const supabase = createServiceRoleClient();
  const [{ data: lead, error: leadError }, { data: notes, error: notesError }, { data: activities, error: activitiesError }] = await Promise.all([
    supabase.from("leads").select("*").eq("id", leadId).single(),
    supabase.from("lead_notes").select("id, lead_id, body, author_name, created_at").eq("lead_id", leadId).order("created_at", { ascending: false }),
    supabase
      .from("lead_activities")
      .select("id, lead_id, type, description, actor_name, metadata, created_at")
      .eq("lead_id", leadId)
      .order("created_at", { ascending: false }),
  ]);

  if (leadError) throw new Error(`Unable to load lead: ${leadError.message}`);
  if (notesError) throw new Error(`Unable to load notes: ${notesError.message}`);
  if (activitiesError) throw new Error(`Unable to load activities: ${activitiesError.message}`);

  return {
    lead,
    notes: notes || [],
    activities: activities || [],
    slaHealth: computeSlaHealth(lead.next_follow_up_at),
  };
}

function countBy<T extends Record<string, unknown>>(items: T[], key: keyof T) {
  const counts = new Map<string, number>();

  for (const item of items) {
    const value = String(item[key]);
    counts.set(value, (counts.get(value) || 0) + 1);
  }

  return Array.from(counts.entries()).map(([label, count]) => ({ label, count }));
}