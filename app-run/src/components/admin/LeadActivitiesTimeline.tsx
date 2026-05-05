import { formatDate } from "@/lib/utils/format";
import type { LeadActivity } from "@/lib/types/crm";

export function LeadActivitiesTimeline({ items }: { items: LeadActivity[] }) {
  return (
    <article className="card">
      <div className="section-header">
        <div>
          <span className="eyebrow">Actividad</span>
          <h3>Timeline</h3>
        </div>
      </div>
      {items.length === 0 ? (
        <p className="muted">No hay actividades registradas todavía.</p>
      ) : (
        <ul className="timeline-list">
          {items.map((item) => (
            <li key={item.id}>
              <div className="timeline-dot" />
              <div>
                <strong>{item.description}</strong>
                <span>{item.actor_name}</span>
              </div>
              <time>{formatDate(item.created_at)}</time>
            </li>
          ))}
        </ul>
      )}
    </article>
  );
}