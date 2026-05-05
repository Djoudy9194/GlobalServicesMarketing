import type { SlaHealth } from "@/lib/types/crm";

export function computeSlaHealth(nextFollowUpAt: string | null): SlaHealth {
  if (!nextFollowUpAt) return "on_track";

  const now = Date.now();
  const due = new Date(nextFollowUpAt).getTime();
  const diffHours = (due - now) / (1000 * 60 * 60);

  if (diffHours < 0) return "overdue";
  if (diffHours <= 24) return "due_soon";
  return "on_track";
}