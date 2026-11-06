// Simulación de renovación con un "test clock" de Stripe (solo modo prueba).
//
// Un test clock es un reloj propio de un cliente de prueba que se puede
// adelantar: así se ve en minutos lo que en la vida real tarda meses.
//
// Pasos:
//   1. Crea un reloj y un cliente vinculado al usuario (metadata.user_id), con una
//      tarjeta que paga bien, y lo suscribe a Gancho Pro → debería quedar Pro.
//   2. Adelanta 1 mes → renovación cobrada → sigue Pro, la fecha de cobro avanza.
//   3. Cambia a una tarjeta que siempre falla y adelanta 1 mes → cobro fallido →
//      past_due (sigue Pro mientras Stripe reintenta).
//   4. Adelanta hasta agotar los reintentos → Stripe cancela → vuelve a Gratis.
//
// Después de cada paso lee de la base lo que escribió el WEBHOOK (este script
// nunca escribe en la base). Requiere npm run dev y stripe listen corriendo.
//
// Uso: npm run simular:renovacion -- email@de.la.cuenta

import Stripe from "stripe";
import { createClient } from "@supabase/supabase-js";

const email = process.argv[2];
const { STRIPE_SECRET_KEY, STRIPE_PRICE_ID, SUPABASE_SECRET_KEY, NEXT_PUBLIC_SUPABASE_URL } = process.env;
if (!email) {
  console.error("Indicá el email: npm run simular:renovacion -- email@ejemplo.com");
  process.exit(1);
}
if (!STRIPE_SECRET_KEY?.startsWith("sk_test_")) {
  console.error("Este script solo corre con una clave de PRUEBA (sk_test_).");
  process.exit(1);
}

const stripe = new Stripe(STRIPE_SECRET_KEY);
// Clave secreta: solo para LEER el resultado y buscar el id del usuario
const admin = createClient(NEXT_PUBLIC_SUPABASE_URL, SUPABASE_SECRET_KEY, {
  auth: { persistSession: false, autoRefreshToken: false },
});

const DAY = 24 * 60 * 60;
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const fecha = (iso) =>
  iso ? new Date(iso).toLocaleDateString("es-AR", { day: "numeric", month: "long", year: "numeric" }) : "—";

async function findUserId() {
  for (let page = 1; page < 20; page++) {
    const { data, error } = await admin.auth.admin.listUsers({ page, perPage: 100 });
    if (error) throw error;
    const user = data.users.find((u) => u.email?.toLowerCase() === email.toLowerCase());
    if (user) return user.id;
    if (data.users.length < 100) break;
  }
  throw new Error(`No hay ningún usuario con el email ${email}`);
}

async function advance(clock, to) {
  await stripe.testHelpers.testClocks.advance(clock.id, { frozen_time: to });
  for (let i = 0; i < 90; i++) {
    const c = await stripe.testHelpers.testClocks.retrieve(clock.id);
    if (c.status === "ready") return c;
    if (c.status === "internal_failure") throw new Error("El test clock falló");
    await sleep(2000);
  }
  throw new Error("El test clock tardó demasiado");
}

/** Espera a que el webhook deje la base en el estado esperado */
async function waitFor(userId, expected, label) {
  let last = null;
  for (let i = 0; i < 30; i++) {
    const [{ data: profile }, { data: sub }] = await Promise.all([
      admin.from("profiles").select("plan").eq("id", userId).single(),
      admin.from("subscriptions").select("status, current_period_end").eq("user_id", userId).maybeSingle(),
    ]);
    last = { plan: profile?.plan, status: sub?.status, periodEnd: sub?.current_period_end };
    if (expected(last)) break;
    await sleep(2000);
  }
  const ok = expected(last);
  console.log(
    `  ${ok ? "✅" : "❌"} ${label}\n     base: plan=${last.plan} · estado=${last.status ?? "—"} · próximo cobro=${fecha(last.periodEnd)}`,
  );
  return ok;
}

let failures = 0;
const userId = await findUserId();
console.log(`Simulación de renovación para ${email}\n`);

// 1. Alta con reloj
const now = Math.floor(Date.now() / 1000);
const clock = await stripe.testHelpers.testClocks.create({ frozen_time: now, name: `Gancho · ${email}` });
const customer = await stripe.customers.create({
  email,
  test_clock: clock.id,
  metadata: { user_id: userId },
  payment_method: "pm_card_visa",
  invoice_settings: { default_payment_method: "pm_card_visa" },
});
await stripe.subscriptions.create({
  customer: customer.id,
  items: [{ price: STRIPE_PRICE_ID }],
  metadata: { user_id: userId },
});
console.log("1. Suscripción nueva (tarjeta que paga)");
if (!(await waitFor(userId, (s) => s.plan === "pro" && s.status === "active", "Queda Pro"))) failures++;
const firstEnd = (await admin.from("subscriptions").select("current_period_end").eq("user_id", userId).single()).data
  ?.current_period_end;

// 2. Renovación exitosa
console.log("\n2. Pasa un mes: renovación");
await advance(clock, now + 32 * DAY);
if (
  !(await waitFor(
    userId,
    (s) => s.plan === "pro" && s.status === "active" && s.periodEnd && s.periodEnd > firstEnd,
    "Se cobró la renovación y la fecha de cobro avanzó un mes",
  ))
)
  failures++;

// 3. Cobro fallido
console.log("\n3. La tarjeta empieza a fallar y pasa otro mes");
const failing = await stripe.paymentMethods.attach("pm_card_chargeCustomerFail", { customer: customer.id });
await stripe.customers.update(customer.id, { invoice_settings: { default_payment_method: failing.id } });
await advance(clock, now + 63 * DAY);
if (
  !(await waitFor(userId, (s) => s.plan === "pro" && s.status === "past_due", "Cobro fallido: past_due, sigue Pro mientras Stripe reintenta"))
)
  failures++;

// 4. Reintentos agotados
console.log("\n4. Pasan las semanas de reintentos");
await advance(clock, now + 92 * DAY);
if (
  !(await waitFor(
    userId,
    (s) => s.plan === "free" && ["canceled", "unpaid"].includes(s.status),
    "Stripe agotó los reintentos: vuelve a Gratis",
  ))
)
  failures++;

console.log(`\nResultado: ${4 - failures} de 4 pasos OK.`);
console.log(`Test clock: ${clock.id} (podés verlo y borrarlo en el dashboard de Stripe).`);
process.exit(failures ? 1 : 0);
