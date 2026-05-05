import Link from "next/link";
import { Container } from "@/components/layout/Container";

export default function HomePage() {
  return (
    <main className="marketing-home">
      <Container>
        <section className="hero-panel">
          <div>
            <span className="eyebrow">Global Services Marketing</span>
            <h1>CRM operativo para una agencia de marketing con embudo, seguimiento y panel comercial.</h1>
            <p>
              Captura leads desde contacto, prioriza oportunidades con scoring determinista y deja el flujo comercial preparado para un equipo admin dentro de Supabase.
            </p>
            <div className="cta-row">
              <Link className="btn btn-primary" href="/contact">
                Solicitar diagnóstico
              </Link>
              <Link className="btn btn-secondary" href="/admin/login">
                Acceder al CRM
              </Link>
            </div>
          </div>
          <div className="hero-metric-card card">
            <span className="eyebrow">Stack</span>
            <ul>
              <li>Next.js App Router</li>
              <li>Supabase Auth + Postgres</li>
              <li>Automatización de follow-ups</li>
              <li>Panel con KPIs y pipeline</li>
            </ul>
          </div>
        </section>
      </Container>
    </main>
  );
}