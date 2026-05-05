const defaultAssignees = (process.env.CRM_DEFAULT_ASSIGNEES || "").split(",").map((value) => value.trim()).filter(Boolean);

export function selectAssignee(seedValue: string, candidates = defaultAssignees) {
  if (!candidates.length) return null;
  const seed = seedValue.split("").reduce((sum, char) => sum + char.charCodeAt(0), 0);
  return candidates[seed % candidates.length] || null;
}