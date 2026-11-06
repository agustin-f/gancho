import type Stripe from "stripe";
import { NextResponse, type NextRequest } from "next/server";
import { syncStripeCustomer } from "@/lib/billing";
import { getStripe } from "@/lib/stripe";
import { createAdminClient } from "@/lib/supabase/admin";

/**
 * Webhook de Stripe: el ÚNICO lugar donde cambia el plan de un usuario.
 *
 * Seguridad:
 * 1. Verifica la firma (header stripe-signature) con STRIPE_WEBHOOK_SECRET.
 *    Un evento sin firma, con firma inventada o modificado en el camino se
 *    rechaza con 400 antes de leer nada.
 * 2. No confía en el contenido del evento: solo toma el id del cliente y le
 *    pregunta a Stripe el estado actual (ver syncStripeCustomer).
 * 3. Idempotente: guarda el id de cada evento procesado; si llega repetido,
 *    responde 200 sin volver a procesarlo. Y aunque se procesara dos veces,
 *    el resultado sería el mismo.
 */

/** Eventos que pueden cambiar el acceso a Pro */
const RELEVANT = new Set<Stripe.Event.Type>([
  "checkout.session.completed",
  "customer.subscription.created",
  "customer.subscription.updated",
  "customer.subscription.deleted",
  "customer.subscription.paused",
  "customer.subscription.resumed",
  "invoice.paid",
  "invoice.payment_failed",
]);

/** El id del cliente de Stripe, esté donde esté en cada tipo de evento */
function customerIdOf(event: Stripe.Event): string | null {
  const obj = event.data.object as { customer?: string | { id: string } | null };
  if (!obj.customer) return null;
  return typeof obj.customer === "string" ? obj.customer : obj.customer.id;
}

export async function POST(request: NextRequest) {
  const secret = process.env.STRIPE_WEBHOOK_SECRET;
  if (!secret) {
    console.error("[webhook] Falta STRIPE_WEBHOOK_SECRET");
    return NextResponse.json({ error: "Webhook no configurado" }, { status: 500 });
  }

  // 1. Firma. Hay que usar el cuerpo CRUDO (texto tal cual llegó): si se
  //    parsea como JSON y se vuelve a armar, la firma ya no coincide.
  const signature = request.headers.get("stripe-signature");
  if (!signature) return NextResponse.json({ error: "Falta la firma" }, { status: 400 });

  const payload = await request.text();
  let event: Stripe.Event;
  try {
    event = getStripe().webhooks.constructEvent(payload, signature, secret);
  } catch (err) {
    console.warn("[webhook] Firma inválida:", (err as Error).message);
    return NextResponse.json({ error: "Firma inválida" }, { status: 400 });
  }

  if (!RELEVANT.has(event.type)) return NextResponse.json({ received: true, ignored: true });

  // 2. ¿Ya lo procesamos?
  const admin = createAdminClient();
  const { data: seen } = await admin.from("stripe_events").select("id").eq("id", event.id).maybeSingle();
  if (seen) return NextResponse.json({ received: true, duplicate: true });

  const customerId = customerIdOf(event);
  if (!customerId) return NextResponse.json({ received: true, ignored: true });

  // 3. Sincronizar con el estado real de Stripe
  try {
    const result = await syncStripeCustomer(customerId);
    console.info(
      `[webhook] ${event.type} → ${result.linked ? `plan ${result.plan} (${result.status ?? "sin suscripción"})` : "cliente sin usuario"}`,
    );
  } catch (err) {
    // 500 → Stripe reintenta el evento más tarde. No lo marcamos como procesado.
    console.error("[webhook] Error al sincronizar:", (err as Error).message);
    return NextResponse.json({ error: "Error al procesar" }, { status: 500 });
  }

  // Recién ahora lo marcamos como procesado (si falló, Stripe lo reintenta).
  // Si dos copias llegan a la vez, la segunda choca con la clave primaria: no pasa nada.
  await admin.from("stripe_events").insert({ id: event.id, type: event.type });

  return NextResponse.json({ received: true });
}
