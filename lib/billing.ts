import "server-only";
import type Stripe from "stripe";
import { getPriceId, getStripe, grantsPro } from "@/lib/stripe";
import { createAdminClient } from "@/lib/supabase/admin";

/**
 * Lógica de facturación del lado del servidor.
 *
 * Principio: el plan del usuario se DEDUCE del estado real de Stripe, nunca de
 * lo que diga el navegador, la URL de "pago exitoso" o el contenido de un evento.
 * Cada vez que algo cambia, le preguntamos a Stripe cómo está el cliente ahora
 * y guardamos ese resultado. Por eso procesar un evento dos veces (o fuera de
 * orden) no rompe nada: el resultado es siempre el mismo estado actual.
 */

const toIso = (unix: number | null | undefined) => (unix ? new Date(unix * 1000).toISOString() : null);

/**
 * Devuelve el cliente de Stripe del usuario, creándolo si no existe.
 * Se guarda en subscriptions para vincular usuario ↔ cliente.
 */
export async function ensureStripeCustomer(userId: string, email: string) {
  const admin = createAdminClient();
  const { data: existing } = await admin
    .from("subscriptions")
    .select("stripe_customer_id")
    .eq("user_id", userId)
    .maybeSingle();
  const stripe = getStripe();
  const oldId = existing?.stripe_customer_id as string | undefined;

  if (oldId) {
    // Reusamos el cliente guardado, salvo que ya no sirva: borrado en Stripe o
    // creado en una simulación con reloj adelantado (test clock).
    const old = await stripe.customers.retrieve(oldId).catch(() => null);
    if (old && !old.deleted && !old.test_clock) return oldId;
  }

  // idempotencyKey: si el usuario hace doble clic, Stripe devuelve el mismo
  // cliente en vez de crear dos. (Distinta si reemplaza a un cliente que no sirve.)
  const customer = await stripe.customers.create(
    { email, metadata: { user_id: userId } },
    { idempotencyKey: oldId ? `gancho-customer-${userId}-replaces-${oldId}` : `gancho-customer-${userId}` },
  );

  const { error } = await admin
    .from("subscriptions")
    .upsert(
      { user_id: userId, stripe_customer_id: customer.id },
      // Si reemplaza a uno viejo, pisa la fila; si no, no toca una existente
      { onConflict: "user_id", ignoreDuplicates: !oldId },
    );
  if (error) throw new Error(`No se pudo guardar el cliente de Stripe: ${error.message}`);

  return customer.id;
}

/** Elige la suscripción que define el plan: una que dé acceso, o si no la más reciente */
function pickSubscription(subs: Stripe.Subscription[], priceId: string) {
  const ours = subs.filter((s) => s.items.data.some((i) => i.price.id === priceId));
  return ours.find((s) => grantsPro(s.status)) ?? ours[0] ?? null;
}

/**
 * Sincroniza un cliente de Stripe con la base: guarda su suscripción y fija el
 * plan (pro/free). Es idempotente: llamarla una o diez veces da el mismo resultado.
 */
export async function syncStripeCustomer(customerId: string) {
  const stripe = getStripe();
  const admin = createAdminClient();
  const priceId = getPriceId();

  // Estado ACTUAL en Stripe (no el del evento, que puede ser viejo o repetido)
  const { data: subs } = await stripe.subscriptions.list({
    customer: customerId,
    status: "all",
    limit: 20,
  });

  // ¿De qué usuario es este cliente? Primero por nuestra tabla; si no está
  // (cliente creado desde el dashboard de Stripe para pruebas), por metadata.
  const { data: row } = await admin
    .from("subscriptions")
    .select("user_id")
    .eq("stripe_customer_id", customerId)
    .maybeSingle();
  let userId = (row?.user_id as string | undefined) ?? subs.find((s) => s.metadata?.user_id)?.metadata.user_id;
  if (!userId) {
    const customer = await stripe.customers.retrieve(customerId);
    if (!customer.deleted) userId = customer.metadata?.user_id;
  }
  if (!userId) {
    console.warn("[billing] Cliente de Stripe sin usuario vinculado:", customerId);
    return { linked: false as const };
  }

  const sub = pickSubscription(subs, priceId);
  const item = sub?.items.data.find((i) => i.price.id === priceId);
  const plan = grantsPro(sub?.status) ? "pro" : "free";

  const { error: upsertError } = await admin.from("subscriptions").upsert(
    {
      user_id: userId,
      stripe_customer_id: customerId,
      stripe_subscription_id: sub?.id ?? null,
      status: sub?.status ?? null,
      price_id: item?.price.id ?? null,
      current_period_end: toIso(item?.current_period_end),
      cancel_at: toIso(sub?.cancel_at),
      cancel_at_period_end: sub?.cancel_at_period_end ?? false,
      updated_at: new Date().toISOString(),
    },
    { onConflict: "user_id" },
  );
  if (upsertError) throw new Error(`No se pudo guardar la suscripción: ${upsertError.message}`);

  const { error: planError } = await admin.from("profiles").update({ plan }).eq("id", userId);
  if (planError) throw new Error(`No se pudo actualizar el plan: ${planError.message}`);

  return { linked: true as const, userId, plan, status: sub?.status ?? null };
}
