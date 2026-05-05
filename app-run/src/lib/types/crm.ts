export type LeadStatus = "new" | "qualified" | "proposal" | "won" | "lost" | "nurturing";

export type PipelineStage = "inbox" | "discovery" | "strategy" | "proposal" | "negotiation" | "closed";

export type LeadPriority = "low" | "medium" | "high" | "urgent";

export type ActivityType =
  | "system"
  | "contact_submitted"
  | "note_added"
  | "status_changed"
  | "stage_changed"
  | "follow_up_scheduled"
  | "follow_up_run"
  | "manual_follow_up"
  | "assignment_changed";

export type SlaHealth = "on_track" | "due_soon" | "overdue";

export interface Lead {
  id: string;
  created_at: string;
  updated_at: string;
  full_name: string;
  company_name: string | null;
  work_email: string;
  phone: string | null;
  website: string | null;
  business_type: string;
  monthly_budget: string;
  primary_goal: string;
  current_problem: string;
  timeline: string;
  source: string;
  status: LeadStatus;
  pipeline_stage: PipelineStage;
  priority: LeadPriority;
  priority_score: number;
  estimated_value: number;
  score_band: "cold" | "warm" | "hot";
  assigned_to: string | null;
  next_follow_up_at: string | null;
  last_activity_at: string | null;
}

export interface LeadNote {
  id: string;
  lead_id: string;
  body: string;
  author_name: string;
  created_at: string;
}

export interface LeadActivity {
  id: string;
  lead_id: string;
  type: ActivityType;
  description: string;
  actor_name: string;
  metadata: Record<string, unknown> | null;
  created_at: string;
}

export interface FollowUpRecord {
  id: string;
  lead_id: string;
  due_at: string;
  status: "pending" | "processing" | "completed" | "failed";
  attempts: number;
  last_error: string | null;
  completed_at: string | null;
}

export interface DashboardKpis {
  totalLeads: number;
  highPriorityLeads: number;
  dueFollowUps: number;
  overdueFollowUps: number;
  leadsByStage: Array<{ stage: PipelineStage; count: number }>;
  leadsByStatus: Array<{ status: LeadStatus; count: number }>;
}