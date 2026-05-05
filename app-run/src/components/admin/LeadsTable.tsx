import Link from "next/link";
import { computeSlaHealth } from "@/lib/services/sla";
import { formatCurrency, formatDate } from "@/lib/utils/format";
import type { Lead } from "@/lib/types/crm";

export function LeadsTable({ items, page, totalPages }: { items: Lead[]; page: number; totalPages: number }) {
  return (
    <div className="card">
      <div className="section-header">
        <div>
          <span className="eyebrow">Leads</span>
          <h3>Vista comercial</h3>
        </div>
      </div>

      {items.length === 0 ? (
        <p className="muted">No hay leads que coincidan con los filtros actuales.</p>
      ) : (
        <div className="table-wrap">
          <table className="crm-table">
            <thead>
              <tr>
                <th>Lead</th>
                <th>Estado</th>
                <th>Etapa</th>
                <th>Prioridad</th>
                <th>Valor</th>
                <th>Seguimiento</th>
              </tr>
            </thead>
            <tbody>
              {items.map((lead) => (
                <tr key={lead.id}>
                  <td>
                    <Link href={`/admin/leads/${lead.id}`}>
                      <strong>{lead.full_name}</strong>
                      <span>{lead.company_name || lead.work_email}</span>
                    </Link>
                  </td>
                  <td>{lead.status}</td>
                  <td>{lead.pipeline_stage}</td>
                  <td>
                    <span className={`badge badge-${lead.priority}`}>{lead.priority}</span>
                  </td>
                  <td>{formatCurrency(Number(lead.estimated_value || 0))}</td>
                  <td>
                    <span className={`badge badge-${computeSlaHealth(lead.next_follow_up_at)}`}>{formatDate(lead.next_follow_up_at)}</span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <div className="table-pagination">
        <span className="muted">Página {page} de {totalPages}</span>
      </div>
    </div>
  );
}