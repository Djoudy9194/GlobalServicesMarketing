import type { Lead } from "@/lib/types/crm";

const budgetWeights: Record<string, number> = {
  "<1000": 5,
  "1000-3000": 15,
  "3000-7000": 28,
  "7000-15000": 38,
  ">15000": 45,
};

const timelineWeights: Record<string, number> = {
  inmediato: 22,
  "30_dias": 16,
  "90_dias": 10,
  explorando: 4,
};

function normalizeBudget(value: string) {
  const normalized = value.replace(/\s+/g, "").toLowerCase();
  if (normalized.includes("15000") || normalized.includes("15k") || normalized.includes("+")) return ">15000";
  if (normalized.includes("7000") || normalized.includes("7k")) return "7000-15000";
  if (normalized.includes("3000") || normalized.includes("3k")) return "3000-7000";
  if (normalized.includes("1000") || normalized.includes("1k")) return "1000-3000";
  return "<1000";
}

function normalizeTimeline(value: string) {
  const normalized = value.toLowerCase();
  if (normalized.includes("inmediato") || normalized.includes("asap")) return "inmediato";
  if (normalized.includes("30")) return "30_dias";
  if (normalized.includes("90")) return "90_dias";
  return "explorando";
}

export function recalculatePriorityScore(lead: Pick<Lead, "monthly_budget" | "timeline" | "website" | "primary_goal" | "current_problem" | "source">) {
  // Deterministic factors: budget, urgency, site maturity, specificity and inbound quality.
  let score = 10;
  score += budgetWeights[normalizeBudget(lead.monthly_budget)] ?? 5;
  score += timelineWeights[normalizeTimeline(lead.timeline)] ?? 4;
  score += lead.website ? 10 : 2;
  score += Math.min(12, Math.floor(lead.primary_goal.length / 35));
  score += Math.min(12, Math.floor(lead.current_problem.length / 45));
  score += /referral|linkedin|clutch|partner/i.test(lead.source) ? 10 : 4;
  return Math.max(0, Math.min(100, score));
}

export function derivePriority(score: number) {
  if (score >= 78) return { priority: "urgent", band: "hot" } as const;
  if (score >= 60) return { priority: "high", band: "hot" } as const;
  if (score >= 38) return { priority: "medium", band: "warm" } as const;
  return { priority: "low", band: "cold" } as const;
}