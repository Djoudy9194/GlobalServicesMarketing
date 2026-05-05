"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { formatDate } from "@/lib/utils/format";
import type { LeadNote } from "@/lib/types/crm";

export function LeadNotesPanel({ leadId, initialNotes }: { leadId: string; initialNotes: LeadNote[] }) {
  const router = useRouter();
  const [notes, setNotes] = useState(initialNotes);
  const [body, setBody] = useState("");
  const [authorName, setAuthorName] = useState("Equipo GSM");
  const [error, setError] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);

    const response = await fetch("/api/admin/notes", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ leadId, body, authorName }),
    });

    const payload = (await response.json()) as { note?: LeadNote; error?: string };
    if (!response.ok || !payload.note) {
      setError(payload.error || "No fue posible guardar la nota.");
      return;
    }

    startTransition(() => {
      setNotes((current) => [payload.note as LeadNote, ...current]);
      setBody("");
      router.refresh();
    });
  }

  return (
    <article className="card">
      <div className="section-header">
        <div>
          <span className="eyebrow">Notas</span>
          <h3>Contexto interno</h3>
        </div>
      </div>

      <form className="form-card" onSubmit={handleSubmit}>
        <label>
          <span>Autor</span>
          <input className="field" value={authorName} onChange={(event) => setAuthorName(event.target.value)} />
        </label>
        <label>
          <span>Nueva nota</span>
          <textarea className="field textarea" value={body} onChange={(event) => setBody(event.target.value)} />
        </label>
        {error && <p className="feedback error">{error}</p>}
        <button className="btn btn-primary" disabled={isPending} type="submit">
          {isPending ? "Guardando..." : "Añadir nota"}
        </button>
      </form>

      <ul className="notes-list">
        {notes.map((note) => (
          <li key={note.id}>
            <strong>{note.author_name}</strong>
            <time>{formatDate(note.created_at)}</time>
            <p>{note.body}</p>
          </li>
        ))}
      </ul>
    </article>
  );
}