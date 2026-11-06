import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { CopyButton } from "@/components/app/CopyButton";
import { Badge } from "@/components/Badge";
import { ProposalBlock } from "@/components/ProposalBlock";
import { formatLong } from "@/lib/dates";
import {
  countWords,
  getProposal,
  STATUS_LABEL,
  TONE_LABEL,
  type ProposalStatus,
} from "@/lib/proposals";
import { updateStatus } from "../actions";

export const metadata: Metadata = {
  title: "Propuesta · Gancho",
  robots: { index: false },
};

const BLOCKS = [
  { key: "hook", title: "Gancho" },
  { key: "understanding", title: "Comprensión" },
  { key: "solution", title: "Solución y valor" },
  { key: "closing", title: "Cierre" },
] as const;

async function ProposalDetail({ params }: Pick<PageProps<"/propuestas/[id]">, "params">) {
  const { id } = await params;
  // Si no existe o es de otra cuenta, RLS no la devuelve: 404 en los dos casos
  // (así tampoco se puede averiguar si un id existe).
  const p = await getProposal(id);
  if (!p) notFound();

  return (
    <>
      <h1 className="mt-4 text-h2">{p.project_title}</h1>
      <p className="mt-2 text-body text-text-muted">
        {[p.client_name, p.budget, TONE_LABEL[p.tone], formatLong(p.created_at)]
          .filter(Boolean)
          .join(" · ")}
      </p>

      {/* Estado: tres botones; el actual queda marcado (aria-pressed) */}
      <form action={updateStatus} className="mt-5 flex flex-wrap items-center gap-2">
        <input type="hidden" name="id" value={p.id} />
        <span className="mr-1 text-label text-text-muted">Estado:</span>
        {(Object.keys(STATUS_LABEL) as ProposalStatus[]).map((status) => {
          const current = p.status === status;
          return (
            <button
              key={status}
              type="submit"
              name="status"
              value={status}
              aria-pressed={current}
              className={`rounded-pill px-3 py-1.5 text-label ring-1 transition-colors ${
                current
                  ? "bg-ink text-paper ring-ink"
                  : "text-text-muted ring-border hover:text-ink"
              }`}
            >
              {STATUS_LABEL[status]}
            </button>
          );
        })}
      </form>

      <article
        aria-label="Propuesta completa"
        className="mt-7 rounded-lg border border-border bg-surface p-5 lg:p-8"
      >
        <div className="flex flex-col gap-7">
          {BLOCKS.map((block, i) => (
            <ProposalBlock key={block.key} step={i + 1} title={block.title}>
              {p[block.key] || (i === 0 ? p.proposal_text : "")}
            </ProposalBlock>
          ))}
        </div>

        <div className="mt-7 flex flex-col gap-4 border-t border-border pt-6 md:flex-row md:items-center md:justify-between">
          <div className="flex items-center gap-3">
            <Badge variant="success">Sin enlaces ni datos de contacto</Badge>
            <p className="text-small text-text-muted">{countWords(p.proposal_text)} palabras</p>
          </div>
          <CopyButton text={p.proposal_text} />
        </div>
      </article>

      <details className="mt-6 rounded-lg border border-border bg-surface p-5 lg:px-8">
        <summary className="cursor-pointer text-body font-semibold">
          Descripción original del proyecto
        </summary>
        <p className="mt-3 text-body whitespace-pre-line text-text-muted">{p.project_description}</p>
      </details>
    </>
  );
}

export default function PropuestaPage({ params }: PageProps<"/propuestas/[id]">) {
  return (
    <div className="max-w-[820px]">
      <Link href="/historial" className="rounded-sm text-small text-text-muted hover:text-ink">
        ← Volver al historial
      </Link>
      <Suspense fallback={<p className="mt-4 text-body text-text-muted">Cargando propuesta…</p>}>
        <ProposalDetail params={params} />
      </Suspense>
    </div>
  );
}
