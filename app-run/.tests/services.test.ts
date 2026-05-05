import test from "node:test";
import assert from "node:assert/strict";
import { computeSlaHealth } from "../src/lib/services/sla";
import { derivePriority, recalculatePriorityScore } from "../src/lib/services/priority";

test("recalculatePriorityScore rewards urgent high-budget leads", () => {
  const high = recalculatePriorityScore({
    monthly_budget: ">15000",
    timeline: "inmediato",
    website: "https://example.com",
    primary_goal: "Escalar captación con campañas multicanal y reporting semanal.",
    current_problem: "El CAC sube cada mes y no hay previsión comercial fiable.",
    source: "referral",
  });

  const low = recalculatePriorityScore({
    monthly_budget: "<1000",
    timeline: "explorando",
    website: null,
    primary_goal: "Más ventas",
    current_problem: "Pocas oportunidades.",
    source: "contact_form",
  });

  assert.ok(high > low);
  assert.equal(derivePriority(high).band, "hot");
});

test("computeSlaHealth classifies overdue and due_soon windows", () => {
  const overdue = new Date(Date.now() - 2 * 60 * 60 * 1000).toISOString();
  const dueSoon = new Date(Date.now() + 3 * 60 * 60 * 1000).toISOString();
  const onTrack = new Date(Date.now() + 72 * 60 * 60 * 1000).toISOString();

  assert.equal(computeSlaHealth(overdue), "overdue");
  assert.equal(computeSlaHealth(dueSoon), "due_soon");
  assert.equal(computeSlaHealth(onTrack), "on_track");
});