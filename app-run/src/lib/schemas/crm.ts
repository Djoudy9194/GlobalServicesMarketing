import { z } from "zod";

export const leadStatuses = ["new", "qualified", "proposal", "won", "lost", "nurturing"] as const;
export const pipelineStages = ["inbox", "discovery", "strategy", "proposal", "negotiation", "closed"] as const;
export const leadPriorities = ["low", "medium", "high", "urgent"] as const;

export const contactSchema = z.object({
  fullName: z.string().trim().min(2).max(120),
  workEmail: z.email().max(160),
  website: z.string().trim().max(200).optional().or(z.literal("")),
  businessType: z.string().trim().min(2).max(120),
  monthlyBudget: z.string().trim().min(1).max(50),
  primaryGoal: z.string().trim().min(10).max(500),
  currentProblem: z.string().trim().min(10).max(1000),
  timeline: z.string().trim().min(2).max(80),
  company: z.string().trim().max(80).optional().or(z.literal("")),
  phone: z.string().trim().max(40).optional().or(z.literal("")),
  source: z.string().trim().max(80).optional().or(z.literal("")),
});

export const leadPatchSchema = z
  .object({
    status: z.enum(leadStatuses).optional(),
    pipeline_stage: z.enum(pipelineStages).optional(),
    assigned_to: z.string().uuid().nullable().optional(),
    estimated_value: z.number().nonnegative().optional(),
    priority: z.enum(leadPriorities).optional(),
    next_follow_up_at: z.iso.datetime().nullable().optional(),
  })
  .refine((value) => Object.keys(value).length > 0, "At least one field is required");

export const noteSchema = z.object({
  leadId: z.string().uuid(),
  body: z.string().trim().min(2).max(2000),
  authorName: z.string().trim().min(2).max(120),
});

export const activitySchema = z.object({
  leadId: z.string().uuid(),
  type: z.string().trim().min(2).max(50),
  description: z.string().trim().min(2).max(500),
  actorName: z.string().trim().min(2).max(120),
  metadata: z.record(z.string(), z.unknown()).optional(),
});