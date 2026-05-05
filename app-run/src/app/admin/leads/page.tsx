import { LeadFilters } from "@/components/admin/LeadFilters";
import { LeadsTable } from "@/components/admin/LeadsTable";
import { Container } from "@/components/layout/Container";
import { requireAdminPage } from "@/lib/auth";
import { getLeadsList } from "@/lib/services/crm-data";

export const dynamic = "force-dynamic";

export default async function AdminLeadsPage({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  await requireAdminPage();
  const params = await searchParams;
  const page = Number(params.page || 1);
  const q = String(params.q || "");
  const status = String(params.status || "");
  const stage = String(params.stage || "");
  const sort = String(params.sort || "created_at_desc") as "created_at_desc" | "priority_desc" | "value_desc";
  const data = await getLeadsList({ page, q, status, stage, sort });

  return (
    <main className="admin-page">
      <Container>
        <div className="page-stack">
          <section className="section-header hero-header">
            <div>
              <span className="eyebrow">Leads</span>
              <h1>Pipeline comercial</h1>
            </div>
          </section>
          <LeadFilters q={q} stage={stage} status={status} sort={sort} />
          <LeadsTable items={data.items as never} page={data.page} totalPages={data.totalPages} />
        </div>
      </Container>
    </main>
  );
}