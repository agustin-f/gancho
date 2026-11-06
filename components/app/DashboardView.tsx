import Link from "next/link";
import type { ReactNode } from "react";
import { Button } from "@/components/Button";
import { formatRelative } from "@/lib/dates";
import { PLAN_LABEL } from "@/lib/plans";
import type { AccountSnapshot, ProposalSummary } from "@/lib/proposals";
import { ProgressBar } from "./ProgressBar";
import { ProposalList } from "./ProposalList";
import { UpgradeBanner } from "./UpgradeBanner";

function MetricCard({
  label,
  shortLabel,
  value,
  children,
  className = "",
}: {
  label: string;
  /** Etiqueta más corta para mobile */
  shortLabel?: string;
  value: ReactNode;
  children?: ReactNode;
  className?: string;
}) {
  return (
    <div className={`rounded-lg border border-border bg-surface p-5 lg:p-6 ${className}`}>
      <p className="text-label uppercase text-text-muted">
        {shortLabel ? (
          <>
            <span className="md:hidden">{shortLabel}</span>
            <span className="hidden md:inline">{label}</span>
          </>
        ) : (
          label
        )}
      </p>
      <p className="mt-3 font-display text-[40px] leading-none font-bold tracking-[-1.5px] lg:text-[48px]">
        {value}
      </p>
      {children && <div className="mt-3 lg:mt-[13px]">{children}</div>}
    </div>
  );
}

/** El panel "dibujado": recibe los datos ya cargados (así se puede previsualizar en /dev). */
export function DashboardView({
  account,
  recent,
}: {
  account: AccountSnapshot;
  recent: ProposalSummary[];
}) {
  const { usage } = account;
  const firstName = account.name.split(" ")[0];
  const last = recent[0];

  const subtitle =
    usage.remaining === null
      ? "Plan Pro: propuestas ilimitadas."
      : usage.remaining === 0
        ? `Usaste tus ${usage.limit} propuestas gratis de este mes.`
        : `Te ${usage.remaining === 1 ? "queda 1 propuesta gratis" : `quedan ${usage.remaining} propuestas gratis`} este mes.`;

  return (
    <>
      <div className="flex flex-col gap-5 md:flex-row md:items-start md:justify-between">
        <div>
          <h1 className="text-h2">{firstName ? `Hola, ${firstName}` : "Hola"}</h1>
          <p className="mt-2 text-body text-text-muted">{subtitle}</p>
        </div>
        <Button href="/nueva" className="md:mt-1.5">
          Nueva propuesta
        </Button>
      </div>

      {/* Métricas */}
      <div className="mt-5 grid grid-cols-2 gap-3 md:mt-[29px] md:gap-6 lg:grid-cols-3">
        <MetricCard
          label="Propuestas este mes"
          shortLabel="Este mes"
          value={usage.limit === null ? usage.used : `${usage.used} / ${usage.limit}`}
        >
          {usage.limit === null ? (
            <p className="text-small text-text-muted">Sin límite</p>
          ) : (
            <ProgressBar
              value={usage.used}
              max={usage.limit}
              label={`${usage.used} de ${usage.limit} propuestas usadas este mes`}
            />
          )}
        </MetricCard>

        <MetricCard label="Plan actual" shortLabel="Plan" value={PLAN_LABEL[usage.plan]}>
          {usage.plan === "free" ? (
            <p className="text-small text-text-accent">
              <span className="md:hidden">Pasá a Pro</span>
              <span className="hidden md:inline">Pasá a Pro para propuestas ilimitadas</span>
            </p>
          ) : (
            <p className="text-small text-text-muted">Propuestas ilimitadas</p>
          )}
        </MetricCard>

        <MetricCard
          label="Última propuesta"
          value={last ? formatRelative(last.created_at) : "—"}
          className="hidden lg:block"
        >
          <p className="truncate text-small text-text-muted">
            {last ? last.project_title : "Todavía no generaste ninguna"}
          </p>
        </MetricCard>
      </div>

      {/* Propuestas recientes */}
      <section
        aria-labelledby="recientes-title"
        className="mt-8 md:mt-7 md:overflow-hidden md:rounded-lg md:border md:border-border md:bg-surface"
      >
        <div className="mb-4 flex items-center justify-between gap-4 md:mb-0 md:px-6 md:py-[22px]">
          <h2 id="recientes-title" className="text-h3">
            Propuestas recientes
          </h2>
          {recent.length > 0 && (
            <>
              <Link href="/historial" className="rounded-sm text-body text-text-accent md:hidden">
                Ver todas
              </Link>
              <div className="hidden md:block">
                <Button href="/historial" variant="secondary">
                  Ver historial
                </Button>
              </div>
            </>
          )}
        </div>

        {recent.length > 0 ? (
          <ProposalList proposals={recent} />
        ) : (
          <div className="rounded-lg border border-border bg-surface p-6 text-center md:rounded-none md:border-0 md:border-t md:pb-10">
            <p className="text-body font-semibold">Todavía no generaste propuestas</p>
            <p className="mt-1 text-body text-text-muted">
              Pegá la descripción de un proyecto y Gancho escribe la primera por vos.
            </p>
          </div>
        )}
      </section>

      {usage.plan === "free" && (
        <div className="mt-8 md:mt-7">
          <UpgradeBanner />
        </div>
      )}
    </>
  );
}
