import { notFound } from "next/navigation";
import { LeadActivitiesTimeline } from "@/components/admin/LeadActivitiesTimeline";
import { LeadNotesPanel } from "@/components/admin/LeadNotesPanel";
import { LeadProfileForm } from "@/components/admin/LeadProfileForm";
import { Container } from "@/components/layout/Container";
import { requireAdminPage } from "@/lib/auth";
import { getLeadDetail } from "@/lib/services/crm-data";
import { formatCurrency, formatDate } from "@/lib/utils/format";

export const dynamic = "force-dynamic";

export default async function AdminLeadDetailPage({ params }: { params: Promise<{ id: string }> }) {
  await requireAdminPage();
  const { id } = await params;

  try {
    const detail = await getLeadDetail(id);
    const lead = detail.lead;

    return (
      <main className="admin-page">
        <Container>
          <div className="page-stack">
            <section className="card hero-detail">
              <div>
                <span className="eyebrow">Lead</span>
                <h1>{lead.full_name}</h1>
                <p>{lead.company_name || lead.work_email}</p>
              </div>
              <div className="detail-metrics">
                <div>
                  <span>Valor</span>
                  <strong>{formatCurrency(Number(lead.estimated_value || 0))}</strong>
                </div>
                <div>
                  <span>Próximo follow-up</span>
                  <strong>{formatDate(lead.next_follow_up_at)}</strong>
                </div>
                <div>
                  <span>SLA</span>
                  <strong>{detail.slaHealth}</strong>
                </div>
              </div>
            </section>

            <section className="admin-grid detail-grid">
              <LeadProfileForm lead={lead} />
              <LeadNotesPanel initialNotes={detail.notes as never} leadId={lead.id} />
            </section>

            <LeadActivitiesTimeline items={detail.activities as never} />
          </div>
        </Container>
      </main>
    );
  } catch {
    notFound();
  }
}