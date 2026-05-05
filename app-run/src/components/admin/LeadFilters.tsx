type LeadFiltersProps = {
  q?: string;
  status?: string;
  stage?: string;
  sort?: string;
};

export function LeadFilters({ q = "", status = "", stage = "", sort = "created_at_desc" }: LeadFiltersProps) {
  return (
    <form className="card form-card" action="/admin/leads" method="get">
      <div className="section-header">
        <div>
          <span className="eyebrow">Filtros</span>
          <h3>Explorar pipeline</h3>
        </div>
      </div>
      <div className="form-grid">
        <label>
          <span>Búsqueda</span>
          <input className="field" defaultValue={q} name="q" placeholder="Nombre, empresa o email" />
        </label>
        <label>
          <span>Estado</span>
          <select className="field" defaultValue={status} name="status">
            <option value="">Todos</option>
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
          <select className="field" defaultValue={stage} name="stage">
            <option value="">Todas</option>
            <option value="inbox">Inbox</option>
            <option value="discovery">Discovery</option>
            <option value="strategy">Strategy</option>
            <option value="proposal">Proposal</option>
            <option value="negotiation">Negotiation</option>
            <option value="closed">Closed</option>
          </select>
        </label>
        <label>
          <span>Orden</span>
          <select className="field" defaultValue={sort} name="sort">
            <option value="created_at_desc">Más recientes</option>
            <option value="priority_desc">Mayor prioridad</option>
            <option value="value_desc">Mayor valor</option>
          </select>
        </label>
      </div>
      <div className="cta-row">
        <button className="btn btn-primary" type="submit">
          Aplicar filtros
        </button>
        <a className="btn btn-secondary" href="/admin/leads">
          Limpiar
        </a>
      </div>
    </form>
  );
}