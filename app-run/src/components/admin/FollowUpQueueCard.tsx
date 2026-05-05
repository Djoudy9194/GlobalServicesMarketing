import { formatDate } from "@/lib/utils/format";

type FollowUpItem = {
  id: string;
  full_name: string;
  company_name: string | null;
  next_follow_up_at: string | null;
};

export function FollowUpQueueCard({ items }: { items: FollowUpItem[] }) {
  return (
    <article className="card">
      <div className="section-header">
        <div>
          <span className="eyebrow">Seguimientos</span>
          <h3>Próximas acciones</h3>
        </div>
      </div>
      {items.length === 0 ? (
        <p className="muted">No hay seguimientos pendientes.</p>
      ) : (
        <ul className="queue-list">
          {items.map((item) => (
            <li key={item.id}>
              <div>
                <strong>{item.full_name}</strong>
                <span>{item.company_name || "Sin empresa"}</span>
              </div>
              <time>{formatDate(item.next_follow_up_at)}</time>
            </li>
          ))}
        </ul>
      )}
    </article>
  );
}