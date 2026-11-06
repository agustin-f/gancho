import { logout } from "@/app/auth/actions";
import type { AccountSnapshot } from "@/lib/proposals";
import { ProgressBar } from "./ProgressBar";
import { UpgradeButton } from "./UpgradeButton";

export function Avatar({ name, className = "" }: { name: string; className?: string }) {
  const initial = name.trim().charAt(0).toUpperCase();
  return (
    <span
      aria-hidden
      className={`grid size-9 shrink-0 place-items-center rounded-pill bg-accent-soft font-display text-[15px] font-bold text-text-accent ${className}`}
    >
      {initial}
    </span>
  );
}

/** Tarjeta del plan (abajo de la sidebar) */
export function PlanCard({ account }: { account: AccountSnapshot }) {
  const { usage } = account;

  if (usage.limit === null) {
    return (
      <div className="rounded-lg bg-paper p-4">
        <p className="text-label uppercase text-text-muted">Plan Pro</p>
        <p className="mt-2 text-body font-semibold">
          {usage.used} {usage.used === 1 ? "propuesta" : "propuestas"} este mes
        </p>
        <p className="mt-1 text-small text-text-muted">Propuestas ilimitadas.</p>
      </div>
    );
  }

  return (
    <div className="rounded-lg bg-paper p-4">
      <p className="text-label uppercase text-text-muted">Plan gratis</p>
      <p className="mt-2 text-body font-semibold">
        {usage.used} de {usage.limit} propuestas este mes
      </p>
      <ProgressBar
        value={usage.used}
        max={usage.limit}
        label={`${usage.used} de ${usage.limit} propuestas usadas`}
        className="mt-3"
      />
      <div className="mt-3">
        <UpgradeButton fullWidth />
      </div>
    </div>
  );
}

/** Usuario + cerrar sesión (abajo de la sidebar) */
export function UserBlock({ account }: { account: AccountSnapshot }) {
  return (
    <div className="flex items-center gap-3">
      <Avatar name={account.name || account.email} />
      <div className="min-w-0 flex-1">
        <p className="truncate text-body font-semibold">{account.name || "Tu cuenta"}</p>
        <p className="truncate text-small text-text-muted">{account.email}</p>
      </div>
      <form action={logout}>
        <button
          type="submit"
          className="rounded-sm text-small text-text-muted underline-offset-2 hover:text-ink hover:underline"
        >
          Salir
        </button>
      </form>
    </div>
  );
}
