import { formatCurrency } from "@/lib/utils/format";

type KpiCard = {
  label: string;
  value: number;
  accent?: string;
  currency?: boolean;
};

export function KpiCards({ items }: { items: KpiCard[] }) {
  return (
    <div className="admin-grid kpi-grid">
      {items.map((item) => (
        <article className="card kpi-card" key={item.label}>
          <span className="eyebrow">{item.label}</span>
          <strong style={{ color: item.accent || "inherit" }}>
            {item.currency ? formatCurrency(item.value) : item.value}
          </strong>
        </article>
      ))}
    </div>
  );
}