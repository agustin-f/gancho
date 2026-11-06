import "server-only";
import { connection } from "next/server";
import { createClient } from "@/lib/supabase/server";

export type SubscriptionInfo = {
  hasCustomer: boolean;
  status: string | null;
  currentPeriodEnd: string | null;
  /** Fecha en que termina si el usuario canceló (sigue Pro hasta entonces) */
  endsAt: string | null;
};

/**
 * Suscripción del usuario logueado, leída con SU sesión: RLS solo devuelve su
 * fila. Solo lectura: la escribe el webhook de Stripe.
 */
export async function getSubscription(): Promise<SubscriptionInfo> {
  await connection();
  const supabase = await createClient();
  const { data } = await supabase
    .from("subscriptions")
    .select("stripe_customer_id, status, current_period_end, cancel_at, cancel_at_period_end")
    .maybeSingle();

  return {
    hasCustomer: Boolean(data?.stripe_customer_id),
    status: data?.status ?? null,
    currentPeriodEnd: data?.current_period_end ?? null,
    endsAt: data?.cancel_at ?? (data?.cancel_at_period_end ? (data?.current_period_end ?? null) : null),
  };
}
