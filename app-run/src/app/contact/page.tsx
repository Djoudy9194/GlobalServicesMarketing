"use client";

import { FormEvent, useMemo, useState } from "react";
import { Container } from "@/components/layout/Container";

type FormDataState = {
  fullName: string;
  workEmail: string;
  website: string;
  businessType: string;
  monthlyBudget: string;
  primaryGoal: string;
  currentProblem: string;
  timeline: string;
  company: string;
  phone: string;
};

const INITIAL_FORM_DATA: FormDataState = {
  fullName: "",
  workEmail: "",
  website: "",
  businessType: "",
  monthlyBudget: "3000-7000",
  primaryGoal: "",
  currentProblem: "",
  timeline: "30_dias",
  company: "",
  phone: "",
};

export default function ContactPage() {
  const [formData, setFormData] = useState<FormDataState>(INITIAL_FORM_DATA);
  const [showError, setShowError] = useState(false);
  const [result, setResult] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [networkError, setNetworkError] = useState<string | null>(null);

  const emailIsValid = useMemo(() => {
    if (!formData.workEmail) return true;
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.workEmail);
  }, [formData.workEmail]);

  function updateField<K extends keyof FormDataState>(key: K, value: FormDataState[K]) {
    setFormData((prev) => ({ ...prev, [key]: value }));
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setNetworkError(null);
    setResult(null);

    const isValid =
      formData.fullName.trim() &&
      formData.workEmail.trim() &&
      formData.businessType.trim() &&
      formData.primaryGoal.trim() &&
      formData.currentProblem.trim() &&
      emailIsValid;

    if (!isValid) {
      setShowError(true);
      return;
    }

    setShowError(false);
    setIsSubmitting(true);

    try {
      const response = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(formData),
      });

      const data = (await response.json()) as { message?: string; error?: string };

      if (!response.ok) {
        setNetworkError(data.error || "No fue posible registrar la solicitud.");
        return;
      }

      setResult(data.message || "Solicitud registrada correctamente.");
      setFormData(INITIAL_FORM_DATA);
    } catch {
      setNetworkError("Error de red. Intenta nuevamente en unos minutos.");
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <main className="contact-page">
      <Container>
        <section className="contact-layout">
          <div>
            <span className="eyebrow">Nuevo lead</span>
            <h1>Solicita un diagnóstico comercial y convierte tu captación en un pipeline accionable.</h1>
            <p>
              Esta entrada crea el lead, calcula prioridad, programa seguimiento inicial y deja trazabilidad para el equipo comercial.
            </p>
          </div>

          <form className="card form-card" noValidate onSubmit={handleSubmit}>
            <div className="form-grid">
              <label>
                <span>Nombre completo</span>
                <input className="field" value={formData.fullName} onChange={(e) => updateField("fullName", e.target.value)} />
              </label>
              <label>
                <span>Email de trabajo</span>
                <input className="field" type="email" value={formData.workEmail} onChange={(e) => updateField("workEmail", e.target.value)} />
              </label>
              <label>
                <span>Empresa</span>
                <input className="field" value={formData.company} onChange={(e) => updateField("company", e.target.value)} />
              </label>
              <label>
                <span>Teléfono</span>
                <input className="field" value={formData.phone} onChange={(e) => updateField("phone", e.target.value)} />
              </label>
              <label>
                <span>Web</span>
                <input className="field" value={formData.website} onChange={(e) => updateField("website", e.target.value)} />
              </label>
              <label>
                <span>Tipo de negocio</span>
                <input className="field" value={formData.businessType} onChange={(e) => updateField("businessType", e.target.value)} />
              </label>
              <label>
                <span>Presupuesto mensual</span>
                <select className="field" value={formData.monthlyBudget} onChange={(e) => updateField("monthlyBudget", e.target.value)}>
                  <option value="<1000">Menos de 1.000 EUR</option>
                  <option value="1000-3000">1.000 - 3.000 EUR</option>
                  <option value="3000-7000">3.000 - 7.000 EUR</option>
                  <option value="7000-15000">7.000 - 15.000 EUR</option>
                  <option value=">15000">Más de 15.000 EUR</option>
                </select>
              </label>
              <label>
                <span>Ventana de decisión</span>
                <select className="field" value={formData.timeline} onChange={(e) => updateField("timeline", e.target.value)}>
                  <option value="inmediato">Inmediato</option>
                  <option value="30_dias">30 días</option>
                  <option value="90_dias">90 días</option>
                  <option value="explorando">Solo explorando</option>
                </select>
              </label>
            </div>

            <label>
              <span>Objetivo principal</span>
              <textarea className="field textarea" value={formData.primaryGoal} onChange={(e) => updateField("primaryGoal", e.target.value)} />
            </label>
            <label>
              <span>Problema actual</span>
              <textarea className="field textarea" value={formData.currentProblem} onChange={(e) => updateField("currentProblem", e.target.value)} />
            </label>

            {showError && <p className="feedback error">Revisa los campos obligatorios y el formato del email.</p>}
            {networkError && <p className="feedback error">{networkError}</p>}
            {result && <p className="feedback success">{result}</p>}

            <button className="btn btn-primary" disabled={isSubmitting} type="submit">
              {isSubmitting ? "Registrando lead..." : "Enviar solicitud"}
            </button>
          </form>
        </section>
      </Container>
    </main>
  );
}