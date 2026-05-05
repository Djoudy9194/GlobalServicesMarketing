import { FollowUpQueueCard } from "@/components/admin/FollowUpQueueCard";
import { KpiCards } from "@/components/admin/KpiCards";
import { LeadActivitiesTimeline } from "@/components/admin/LeadActivitiesTimeline";
import { Container } from "@/components/layout/Container";
import { requireAdminPage } from "@/lib/auth";
import { getDashboardSummary } from "@/lib/services/crm-data";

export const dynamic = "force-dynamic";

export default async function AdminDashboardPage() {
  await requireAdminPage();
  const summary = await getDashboardSummary();

  return (
    <main className="admin-page">
      <Container>
        <div className="page-stack">
          <section className="section-header hero-header">
            <div>
              <span className="eyebrow">Dashboard</span>
              <h1>Vista ejecutiva del pipeline</h1>
            </div>
          </section>

          <KpiCards
            items={[
              { label: "Total leads", value: summary.kpis.totalLeads },
              { label: "Alta prioridad", value: summary.kpis.highPriorityLeads, accent: "#b42318" },
              { label: "Follow-ups hoy", value: summary.kpis.dueFollowUps, accent: "#83391b" },
              { label: "Overdue", value: summary.kpis.overdueFollowUps, accent: "#0f766e" },
              { label: "Pipeline estimado", value: summary.kpis.estimatedPipelineValue, currency: true },
            ]}
          />

          <section className="admin-grid dashboard-grid">
            <article className="card">
              <div className="section-header">
                <div>
                  <span className="eyebrow">Embudo</span>
                  <h3>Leads por etapa</h3>
                </div>
              </div>
              <ul className="queue-list">
                {summary.leadsByStage.map((item) => (
                  <li key={item.label}>
                    <span>{item.label}</span>
                    <strong>{item.count}</strong>
                  </li>
                ))}
              </ul>
            </article>

            <article className="card">
              <div className="section-header">
                <div>
                  <span className="eyebrow">Estados</span>
                  <h3>Leads por status</h3>
                </div>
              </div>
              <ul className="queue-list">
                {summary.leadsByStatus.map((item) => (
                  <li key={item.label}>
                    <span>{item.label}</span>
                    <strong>{item.count}</strong>
                  </li>
                ))}
              </ul>
            </article>
          </section>

          <section className="admin-grid dashboard-grid">
            <FollowUpQueueCard items={summary.followUps} />
            <LeadActivitiesTimeline items={summary.recentActivities as never} />
          </section>
        </div>
      </Container>
    </main>
  );
}