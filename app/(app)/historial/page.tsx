import type { Metadata } from "next";
import { Suspense } from "react";
import { ProposalList } from "@/components/app/ProposalList";
import { Button } from "@/components/Button";
import { listProposals } from "@/lib/proposals";

export const metadata: Metadata = {
  title: "Historial · Gancho",
  robots: { index: false },
};

async function History() {
  const proposals = await listProposals();

  if (proposals.length === 0) {
    return (
      <div className="mt-8 rounded-lg border border-border bg-surface p-8 text-center">
        <p className="text-body font-semibold">Todavía no generaste propuestas</p>
        <div className="mt-5">
          <Button href="/nueva">Generar la primera</Button>
        </div>
      </div>
    );
  }

  return (
    <>
      <p className="mt-2 text-body text-text-muted">
        {proposals.length === 1 ? "1 propuesta" : `${proposals.length} propuestas`}
      </p>
      <div className="mt-7 md:overflow-hidden md:rounded-lg md:border md:border-border md:bg-surface">
        <ProposalList proposals={proposals} />
      </div>
    </>
  );
}

export default function HistorialPage() {
  return (
    <>
      <div className="flex flex-col gap-5 md:flex-row md:items-start md:justify-between">
        <h1 className="text-h2">Historial</h1>
        <Button href="/nueva">Nueva propuesta</Button>
      </div>
      <Suspense fallback={<p className="mt-2 text-body text-text-muted">Cargando…</p>}>
        <History />
      </Suspense>
    </>
  );
}
