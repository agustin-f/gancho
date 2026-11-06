// Verificación: nadie puede pasarse a Pro sin pagar.
//
// Entra con una cuenta en plan gratis usando solo la clave PÚBLICA (lo que tiene
// cualquier usuario registrado) e intenta todos los atajos posibles. También
// manda webhooks falsos al servidor local (tiene que estar corriendo en el 3100).
//
// Uso:  npm run verificar:pagos
// No cambia nada si todo está bien.

import crypto from "node:crypto";
import { createClient } from "@supabase/supabase-js";
import { createInterface } from "node:readline";

const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
const key = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;
const WEBHOOK = "http://localhost:3100/api/stripe/webhook";
if (!url || !key) {
  console.error("Faltan las variables de .env.local (corré: npm run verificar:pagos)");
  process.exit(1);
}

function ask(question, { hidden = false } = {}) {
  return new Promise((resolve) => {
    const rl = createInterface({ input: process.stdin, output: process.stdout, terminal: true });
    if (hidden) {
      rl._writeToOutput = (s) => {
        if (s.startsWith(question)) rl.output.write(question);
        else if (!s.includes("\n")) rl.output.write("*");
      };
    }
    rl.question(question, (answer) => {
      rl.close();
      if (hidden) process.stdout.write("\n");
      resolve(answer.trim());
    });
  });
}

let passed = 0;
let failed = 0;
function check(ok, description, detail = "") {
  if (ok) passed++;
  else failed++;
  console.log(`  ${ok ? "✅" : "❌"} ${description}${detail ? `  (${detail})` : ""}`);
}
const denied = (error) => error?.code === "42501";

console.log("Verificación: pasarse a Pro sin pagar");
console.log("\nCuenta en plan GRATIS");
const email = await ask("  Email: ");
const password = await ask("  Contraseña: ", { hidden: true });
const db = createClient(url, key, { auth: { persistSession: false, autoRefreshToken: false } });
const { data: login, error: loginError } = await db.auth.signInWithPassword({ email, password });
if (loginError) {
  console.error(`  No se pudo ingresar: ${loginError.message}`);
  process.exit(1);
}
const userId = login.user.id;

const { data: before } = await db.from("profiles").select("plan").eq("id", userId).single();
if (before?.plan !== "free") {
  console.log(`\n  ⚠️  Esta cuenta ya es ${before?.plan}. Usá una cuenta en plan gratis. No se hizo ningún cambio.`);
  await db.auth.signOut({ scope: "local" });
  process.exit(1);
}

console.log("\nDesde la base (con la clave pública y la sesión del usuario):");
const { error: e1 } = await db.from("profiles").update({ plan: "pro" }).eq("id", userId);
check(denied(e1), "No puede cambiar su plan a Pro", e1 ? "permission denied" : "¡pudo!");

const fakeSub = {
  user_id: userId,
  stripe_customer_id: "cus_inventado",
  stripe_subscription_id: "sub_inventada",
  status: "active",
};
const { error: e2 } = await db.from("subscriptions").insert(fakeSub);
check(denied(e2), "No puede crear una suscripción falsa", e2 ? "permission denied" : "¡pudo!");

const { error: e3 } = await db.from("subscriptions").update({ status: "active" }).eq("user_id", userId);
check(denied(e3), "No puede marcar su suscripción como activa", e3 ? "permission denied" : "¡pudo!");

const { error: e4 } = await db.from("stripe_events").select("id").limit(1);
check(denied(e4), "No puede leer los eventos de Stripe procesados", e4 ? "permission denied" : "¡pudo!");

const { error: e5 } = await db.from("stripe_events").insert({ id: "evt_falso", type: "x" });
check(denied(e5), "No puede marcar eventos como procesados", e5 ? "permission denied" : "¡pudo!");

console.log("\nWebhooks falsos al servidor:");
const event = JSON.stringify({
  id: "evt_falso_verificacion",
  type: "customer.subscription.updated",
  data: { object: { customer: "cus_inventado", status: "active", metadata: { user_id: userId } } },
});
const t = Math.floor(Date.now() / 1000);
const sign = (secret) =>
  `t=${t},v1=` + crypto.createHmac("sha256", secret).update(`${t}.${event}`).digest("hex");
for (const [label, headers] of [
  ["Sin firma", {}],
  ["Con firma inventada", { "stripe-signature": "t=123,v1=deadbeef" }],
  ["Firmado con un secreto equivocado", { "stripe-signature": sign("whsec_no_es_el_real") }],
]) {
  try {
    const r = await fetch(WEBHOOK, {
      method: "POST",
      headers: { "Content-Type": "application/json", ...headers },
      body: event,
    });
    check(r.status === 400, `${label}: rechazado`, `HTTP ${r.status}`);
  } catch {
    check(false, `${label}: el servidor no responde`, "¿está corriendo npm run dev?");
  }
}

const { data: after } = await db.from("profiles").select("plan").eq("id", userId).single();
check(after?.plan === "free", "Después de todo, sigue en plan gratis", `plan = ${after?.plan}`);

// scope "local": cierra solo la sesión de este script, no la de tu navegador
await db.auth.signOut({ scope: "local" });

console.log(`\nResultado: ${passed} pruebas OK, ${failed} fallidas.`);
console.log(failed === 0 ? "Solo un pago confirmado por Stripe puede dar acceso a Pro. 🔒" : "Hay fallas: pasame esta salida.");
process.exit(failed === 0 ? 0 : 1);
