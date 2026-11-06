"use server";

import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { ensureStripeCustomer } from "@/lib/billing";
import { getPriceId, getStripe, grantsPro } from "@/lib/stripe";
import { createClient } from "@/lib/supabase/server";

/**
 * Acciones de facturación. Ninguna cambia el plan: solo llevan al usuario a
 * páginas de Stripe. El plan cambia únicamente cuando Stripe confirma el pago
 * por el webhook.
 */

async function requireUser() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect("/auth/sesion-vencida");
  return { supabase, user };
}

async function siteOrigin() {
  return (await headers()).get("origin") ?? "http://localhost:3100";
}

/** "Pasar a Pro": crea una sesión de Stripe Checkout y redirige ahí. */
export async function startCheckout() {
  const { supabase, user } = await requireUser();

  // Si ya tiene una suscripción con acceso, no le cobramos dos veces:
  // lo mandamos al portal para que la gestione.
  const { data: current } = await supabase
    .from("subscriptions")
    .select("status")
    .eq("user_id", user.id)
    .maybeSingle();
  if (grantsPro(current?.status)) return openBillingPortal();

  const customerId = await ensureStripeCustomer(user.id, user.email ?? "");
  const origin = await siteOrigin();

  const session = await getStripe().checkout.sessions.create({
    mode: "subscription",
    customer: customerId,
    // El precio lo elige el servidor, nunca el navegador
    line_items: [{ price: getPriceId(), quantity: 1 }],
    client_reference_id: user.id,
    subscription_data: { metadata: { user_id: user.id } },
    locale: "es",
    // Estas páginas SOLO muestran mensajes; no cambian nada.
    success_url: `${origin}/plan?checkout=exito`,
    cancel_url: `${origin}/plan?checkout=cancelado`,
  });

  if (!session.url) throw new Error("Stripe no devolvió la URL de Checkout");
  redirect(session.url);
}

/** "Gestionar suscripción": abre el Customer Portal de Stripe. */
export async function openBillingPortal() {
  const { supabase, user } = await requireUser();

  // RLS: solo puede leer su propia fila, así que solo puede abrir SU portal
  const { data: row } = await supabase
    .from("subscriptions")
    .select("stripe_customer_id")
    .eq("user_id", user.id)
    .maybeSingle();
  if (!row?.stripe_customer_id) redirect("/plan");

  const portal = await getStripe().billingPortal.sessions.create({
    customer: row.stripe_customer_id,
    return_url: `${await siteOrigin()}/plan`,
    locale: "es",
  });
  redirect(portal.url);
}
