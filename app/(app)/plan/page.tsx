import type { Metadata } from "next";
import { Suspense } from "react";
import { ProgressBar } from "@/components/app/ProgressBar";
import { ManageBillingButton, UpgradeButton } from "@/components/app/UpgradeButton";
import { WaitForPlan } from "@/components/app/WaitForPlan";
import { FormError } from "@/components/auth/FormError";
import { FormNotice } from "@/components/auth/FormNotice";
import { Badge } from "@/components/Badge";
import { CheckIcon } from "@/components/CheckIcon";
import { formatDate } from "@/lib/dates";
import { PLAN_LABEL } from "@/lib/plans";
import { getAccountSnapshot } from "@/lib/proposals";
import { getSubscription } from "@/lib/subscription";
import { redirect } from "next/navigation";

export const metadata: Metadata = {
  title: "Plan y facturación · Gancho",
  robots: { index: false },
};

const PRO_FEATURES = [
  "Propuestas ilimitadas",
  "Historial y edición",
  "Tu perfil y tono guardados",
  "Varios tonos de escritura",
];

async function Billing({ searchParams }: Pick<PageProps<"/plan">, "searchParams">) {
  const [{ checkout }, account, sub] = await Promise.all([
    searchParams,
    getAccountSnapshot(),
    getSubscription(),
  ]);
  if (!account) redirect("/auth/sesion-vencida");

  const isPro = account.usage.plan === "pro";
  const { usage } = account;

  return (
    <>
      {/* Volviendo de Stripe Checkout. Ojo: esta URL NO cambia el plan;
          solo muestra el estado que dejó el webhook. */}
      {checkout === "exito" &&
        (isPro ? (
          <div className="mt-6 max-w-[640px]">
            <FormNotice message="¡Listo! Tu pago se confirmó y ya sos Pro." />
          </div>
        ) : (
          <div className="mt-6 max-w-[640px] rounded-md bg-paper px-3.5 py-3" role="status">
            <p className="text-small text-ink">Estamos confirmando tu pago con Stripe…</p>
            <WaitForPlan />
          </div>
        ))}
      {checkout === "cancelado" && (
        <div className="mt-6 max-w-[640px]">
          <FormNotice message="Cancelaste el pago. No se realizó ningún cobro." />
        </div>
      )}

      <section
        aria-labelledby="plan-actual"
        className={`mt-7 max-w-[640px] rounded-lg p-6 lg:p-8 ${
          isPro ? "on-dark bg-ink text-paper" : "border border-border bg-surface"
        }`}
      >
        <div className="flex items-center justify-between gap-3">
          <p className={`text-label uppercase ${isPro ? "text-paper/70" : "text-text-muted"}`}>
            Plan actual
          </p>
          {isPro && sub.status === "past_due" ? (
            <Badge variant="accent">Pago pendiente</Badge>
          ) : isPro && sub.endsAt ? (
            <Badge variant="accent">Cancelado</Badge>
          ) : (
            <Badge variant={isPro ? "accent" : "neutral"}>{isPro ? "Activo" : "Gratis"}</Badge>
          )}
        </div>

        <h2 id="plan-actual" className="mt-3 text-h1">
          {PLAN_LABEL[usage.plan]}
        </h2>

        {isPro ? (
          <div className="mt-4 flex flex-col gap-2 text-body">
            {sub.status === "past_due" ? (
              <FormError message="No pudimos cobrar tu última factura. Stripe va a reintentar en los próximos días: actualizá tu tarjeta para no perder Pro." />
            ) : sub.endsAt ? (
              <p>
                Tu suscripción termina el <strong>{formatDate(sub.endsAt)}</strong>. Hasta entonces
                seguís teniendo propuestas ilimitadas.
              </p>
            ) : sub.currentPeriodEnd ? (
              <p>
                Próximo cobro: <strong>{formatDate(sub.currentPeriodEnd)}</strong> · USD 9
              </p>
            ) : null}
            <p className="text-paper/70">
              {usage.used} {usage.used === 1 ? "propuesta" : "propuestas"} este mes · sin límite
            </p>
          </div>
        ) : (
          <div className="mt-4">
            <p className="text-body text-text-muted">
              {usage.used} de {usage.limit} propuestas usadas este mes.
            </p>
            <ProgressBar
              value={usage.used}
              max={usage.limit ?? 5}
              label={`${usage.used} de ${usage.limit} propuestas usadas`}
              className="mt-3"
            />
          </div>
        )}

        <div className="mt-7 flex flex-col gap-3 sm:flex-row">
          {!isPro && <UpgradeButton label="Pasar a Pro · USD 9 por mes" />}
          {sub.hasCustomer && <ManageBillingButton variant={isPro ? "primary" : "secondary"} />}
        </div>
      </section>

      {!isPro && (
        <section aria-labelledby="pro-incluye" className="mt-6 max-w-[640px]">
          <h2 id="pro-incluye" className="text-h3">
            Qué incluye Pro
          </h2>
          <ul className="mt-4 flex flex-col gap-3">
            {PRO_FEATURES.map((f) => (
              <li key={f} className="flex items-center gap-3 text-body">
                <CheckIcon tone="success" />
                {f}
              </li>
            ))}
          </ul>
        </section>
      )}

      <p className="mt-8 max-w-[640px] text-small text-text-muted">
        Los pagos los procesa Stripe. Gancho no ve ni guarda los datos de tu tarjeta. Desde
        &quot;Gestionar suscripción&quot; podés cambiar la tarjeta, ver tus facturas o cancelar.
      </p>
    </>
  );
}

export default function PlanPage({ searchParams }: PageProps<"/plan">) {
  return (
    <>
      <h1 className="text-h2">Plan y facturación</h1>
      <Suspense fallback={<p className="mt-6 text-body text-text-muted">Cargando tu plan…</p>}>
        <Billing searchParams={searchParams} />
      </Suspense>
    </>
  );
}
