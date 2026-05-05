"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { PipelineStageSelect } from "@/components/admin/PipelineStageSelect";
import type { Lead } from "@/lib/types/crm";

export function LeadProfileForm({ lead }: { lead: Lead }) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const [error, setError] = useState<string | null>(null);
  const [status, setStatus] = useState(lead.status);
  const [priority, setPriority] = useState(lead.priority);
  const [estimatedValue, setEstimatedValue] = useState(String(lead.estimated_value || 0));
  const [nextFollowUpAt, setNextFollowUpAt] = useState(lead.next_follow_up_at?.slice(0, 16) || "");

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);

    const formData = new FormData(event.currentTarget);
    const payload = {
      status,
      priority,
      pipeline_stage: String(formData.get("pipeline_stage") || lead.pipeline_stage),
      estimated_value: Number(estimatedValue),
      next_follow_up_at: nextFollowUpAt ? new Date(nextFollowUpAt).toISOString() : null,
    };

    const response = await fetch(`/api/admin/leads/${lead.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });
    const data = (await response.json()) as { error?: string };
    if (!response.ok) {
      setError(data.error || "No fue posible actualizar el lead.");
      return;
    }

    startTransition(() => {
      router.refresh();
    });
  }

  async function handleManualFollowUp() {
    setError(null);

    const response = await fetch("/api/admin/follow-ups/run", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ leadId: lead.id }),
    });

    if (!response.ok) {
      const data = (await response.json()) as { error?: string };
      setError(data.error || "No fue posible ejecutar el seguimiento.");
      return;
    }

    startTransition(() => {
      router.refresh();
    });
  }

  return (
    <article className="card">
      <div className="section-header">
        <div>
          <span className="eyebrow">Edición</span>
          <h3>Campos clave</h3>
        </div>
      </div>
      <form className="form-card" onSubmit={handleSubmit}>
        <div className="form-grid">
          <label>
            <span>Estado</span>
            <select className="field" value={status} onChange={(event) => setStatus(event.target.value as Lead["status"])}>
              <option value="new">New</option>
              <option value="qualified">Qualified</option>
              <option value="proposal">Proposal</option>
              <option value="won">Won</option>
              <option value="lost">Lost</option>
              <option value="nurturing">Nurturing</option>
            </select>
          </label>
          <label>
            <span>Etapa</span>
            <PipelineStageSelect value={lead.pipeline_stage} />
          </label>
          <label>
            <span>Prioridad</span>
            <select className="field" value={priority} onChange={(event) => setPriority(event.target.value as Lead["priority"])}>
              <option value="low">Low</option>
              <option value="medium">Medium</option>
              <option value="high">High</option>
              <option value="urgent">Urgent</option>
            </select>
          </label>
          <label>
            <span>Valor estimado</span>
            <input className="field" type="number" value={estimatedValue} onChange={(event) => setEstimatedValue(event.target.value)} />
          </label>
          <label>
            <span>Próximo follow-up</span>
            <input className="field" type="datetime-local" value={nextFollowUpAt} onChange={(event) => setNextFollowUpAt(event.target.value)} />
          </label>
        </div>
        {error && <p className="feedback error">{error}</p>}
        <div className="cta-row">
          <button className="btn btn-primary" disabled={isPending} type="submit">
            {isPending ? "Guardando..." : "Guardar cambios"}
          </button>
          <button className="btn btn-secondary" onClick={handleManualFollowUp} type="button">
            Ejecutar follow-up manual
          </button>
        </div>
      </form>
    </article>
  );
}