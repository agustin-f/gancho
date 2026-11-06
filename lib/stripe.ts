import "server-only";
import Stripe from "stripe";

/**
 * Cliente de Stripe (solo servidor). Usa la clave secreta: con ella se crean
 * cobros, así que nunca puede llegar al navegador.
 */
let client: Stripe | null = null;

export function getStripe() {
  if (client) return client;
  const key = process.env.STRIPE_SECRET_KEY;
  if (!key) throw new Error("Falta STRIPE_SECRET_KEY en .env.local (solo servidor).");
  client = new Stripe(key);
  return client;
}

export function getPriceId() {
  const price = process.env.STRIPE_PRICE_ID;
  if (!price) throw new Error("Falta STRIPE_PRICE_ID en .env.local.");
  return price;
}

/**
 * ¿Este estado de suscripción da acceso a Pro?
 *  - active / trialing: pagada.
 *  - past_due: falló un cobro y Stripe está reintentando (varios días). Mantenemos
 *    Pro mientras tanto; si los reintentos fallan, pasa a canceled/unpaid → free.
 *  - canceled, unpaid, incomplete, incomplete_expired, paused: sin acceso.
 */
export function grantsPro(status: string | null | undefined) {
  return status === "active" || status === "trialing" || status === "past_due";
}
