/** Planes de Gancho. El límite real lo hace cumplir la base (trigger enforce_monthly_limit). */
export type Plan = "free" | "pro";

/** Debe coincidir con free_limit en la migración 20261106165839_generador_y_limite.sql */
export const FREE_MONTHLY_LIMIT = 5;

export const PLAN_LABEL: Record<Plan, string> = {
  free: "Gratis",
  pro: "Pro",
};

export type Usage = {
  plan: Plan;
  used: number;
  /** null = ilimitado */
  limit: number | null;
  /** null = ilimitado */
  remaining: number | null;
};

export function getUsage(plan: Plan, used: number): Usage {
  if (plan === "pro") return { plan, used, limit: null, remaining: null };
  return {
    plan,
    used,
    limit: FREE_MONTHLY_LIMIT,
    remaining: Math.max(0, FREE_MONTHLY_LIMIT - used),
  };
}

/** "2 propuestas gratis restantes", "1 propuesta gratis restante"… */
export function remainingLabel(remaining: number) {
  return remaining === 1
    ? "1 propuesta gratis restante"
    : `${remaining} propuestas gratis restantes`;
}
