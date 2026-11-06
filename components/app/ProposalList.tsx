import Link from "next/link";
import { formatDay } from "@/lib/dates";
import type { ProposalSummary } from "@/lib/proposals";
import { StatusBadge } from "./StatusBadge";

/**
 * Propuestas: tabla en desktop, tarjetas en mobile.
 * Cada fila es un link al detalle; el link "se estira" sobre toda la fila
 * (after:absolute) para que se pueda hacer clic en cualquier parte.
 */
export function ProposalList({ proposals }: { proposals: ProposalSummary[] }) {
  return (
    <>
      {/* Desktop */}
      <table className="hidden w-full text-left md:table">
        <thead className="bg-paper">
          <tr className="text-label uppercase text-text-muted">
            <th scope="col" className="py-3 pr-4 pl-6 font-normal">Proyecto</th>
            <th scope="col" className="w-[18%] py-3 pr-4 font-normal">Cliente</th>
            <th scope="col" className="w-[13%] py-3 pr-4 font-normal">Fecha</th>
            <th scope="col" className="w-[15%] py-3 pr-6 font-normal">Estado</th>
          </tr>
        </thead>
        <tbody>
          {proposals.map((p) => (
            <tr
              key={p.id}
              className="relative border-t border-border transition-colors hover:bg-paper/50"
            >
              <td className="py-[16.5px] pr-4 pl-6">
                <Link
                  href={`/propuestas/${p.id}`}
                  className="text-body font-semibold after:absolute after:inset-0 after:content-['']"
                >
                  {p.project_title}
                </Link>
              </td>
              <td className="py-[16.5px] pr-4 text-body">{p.client_name || "—"}</td>
              <td className="py-[16.5px] pr-4 text-body text-text-muted">{formatDay(p.created_at)}</td>
              <td className="py-[16.5px] pr-6">
                <StatusBadge status={p.status} />
              </td>
            </tr>
          ))}
        </tbody>
      </table>

      {/* Mobile */}
      <ul className="flex flex-col gap-3 md:hidden">
        {proposals.map((p) => (
          <li
            key={p.id}
            className="relative rounded-lg border border-border bg-surface p-4 transition-colors hover:bg-paper/40"
          >
            <div className="flex items-start justify-between gap-3">
              <Link
                href={`/propuestas/${p.id}`}
                className="text-body font-semibold after:absolute after:inset-0 after:rounded-lg after:content-['']"
              >
                {p.project_title}
              </Link>
              <StatusBadge status={p.status} />
            </div>
            <p className="mt-2 text-small text-text-muted">
              {[p.client_name, formatDay(p.created_at)].filter(Boolean).join(" · ")}
            </p>
          </li>
        ))}
      </ul>
    </>
  );
}
