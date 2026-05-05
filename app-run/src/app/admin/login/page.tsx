"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Container } from "@/components/layout/Container";
import { createClient } from "@/lib/supabase/browser";

export default function AdminLoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setLoading(true);
    setError(null);

    const supabase = createClient();
    const { error: authError } = await supabase.auth.signInWithPassword({ email, password });

    if (authError) {
      setError(authError.message);
      setLoading(false);
      return;
    }

    router.push("/admin/dashboard");
    router.refresh();
  }

  return (
    <main className="admin-page">
      <Container>
        <section className="contact-layout">
          <div>
            <span className="eyebrow">Acceso privado</span>
            <h1>Entrar al panel CRM.</h1>
            <p>Autenticación con Supabase Auth usando rol admin y sesión compatible con App Router.</p>
          </div>
          <form className="card form-card" onSubmit={handleSubmit}>
            <label>
              <span>Email</span>
              <input className="field" type="email" value={email} onChange={(event) => setEmail(event.target.value)} />
            </label>
            <label>
              <span>Contraseña</span>
              <input className="field" type="password" value={password} onChange={(event) => setPassword(event.target.value)} />
            </label>
            {error && <p className="feedback error">{error}</p>}
            <button className="btn btn-primary" disabled={loading} type="submit">
              {loading ? "Entrando..." : "Iniciar sesión"}
            </button>
          </form>
        </section>
      </Container>
    </main>
  );
}