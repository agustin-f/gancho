// Verificación del límite del plan gratis (5 propuestas por mes).
//
// Correlo DESPUÉS de generar 5 propuestas con la cuenta A desde /nueva.
// Entra con las dos cuentas usando solo la clave PÚBLICA (como podría hacerlo
// cualquier persona registrada) e intenta saltear el límite directo contra la
// base, sin pasar por la app.
//
// Uso:  npm run verificar:limite
// No crea propuestas nuevas salvo que la base falle (y en ese caso lo informa).

import { createClient } from "@supabase/supabase-js";
import { createInterface } from "node:readline";

const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
const key = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;
if (!url || !key) {
  console.error("Faltan las variables de .env.local (corré: npm run verificar:limite)");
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

async function signIn(label) {
  console.log(`\nCuenta ${label}`);
  const email = await ask("  Email: ");
  const password = await ask("  Contraseña: ", { hidden: true });
  const client = createClient(url, key, { auth: { persistSession: false, autoRefreshToken: false } });
  const { data, error } = await client.auth.signInWithPassword({ email, password });
  if (error) {
    console.error(`  No se pudo ingresar con ${label}: ${error.message}`);
    process.exit(1);
  }
  console.log(`  Sesión iniciada (${email})`);
  return { label, client, id: data.user.id, email };
}

const proposal = (title) => ({
  project_title: title,
  project_description: "Intento de saltear el límite desde la API.",
  proposal_text: "x",
  hook: "x",
  understanding: "x",
  solution: "x",
  closing: "x",
});

console.log("Verificación del límite del plan gratis");
const a = await signIn("A (la que llegó a 5 propuestas)");
const b = await signIn("B");
if (a.id === b.id) {
  console.error("\nIngresaste dos veces con la misma cuenta.");
  process.exit(1);
}

// --- Resumen: con qué cuenta entró cada uno y cuánto lleva ---
// Se muestra siempre primero, para detectar si las cuentas están invertidas.
async function usage(account) {
  const { data, error } = await account.client.rpc("proposals_used_this_month");
  if (error) {
    console.error(`\n  No se pudo leer el uso de ${account.label}: ${error.code} ${error.message}`);
    process.exit(1);
  }
  return Number(data);
}
const usedA = await usage(a);
const usedB = await usage(b);
console.log("\nResumen de este mes:");
console.log(`  A  ${a.email.padEnd(36)} ${usedA} de 5`);
console.log(`  B  ${b.email.padEnd(36)} ${usedB} de 5`);

const signOutBoth = async () => {
  await a.client.auth.signOut({ scope: "local" });
  await b.client.auth.signOut({ scope: "local" });
};

// Si A todavía tiene cupo, los intentos de "saltear el límite" se guardarían de
// verdad y gastarían sus propuestas. Mejor no hacer nada y avisar.
if (usedA < 5) {
  console.log(`\n  ⚠️  A lleva ${usedA} de 5. No se hizo ningún cambio.`);
  if (usedB >= 5) {
    console.log("     B ya tiene 5: parece que generaste con B en el navegador.");
    console.log("     Mirá qué email aparece abajo en la barra lateral, o corré el script");
    console.log("     de nuevo ingresando primero la cuenta que llegó a 5.");
  } else {
    console.log("     Generá las que faltan desde /nueva con esa cuenta y volvé a correr el script.");
  }
  await signOutBoth();
  process.exit(1);
}

console.log("\nCuenta A:");
const { data: profileA } = await a.client.from("profiles").select("plan").eq("id", a.id).single();
check(profileA?.plan === "free", "Está en el plan gratis", `plan = ${profileA?.plan}`);
check(usedA >= 5, "Ya usó sus 5 propuestas del mes", `${usedA} usadas`);

// 1. Insertar directo en la tabla, sin pasar por la app
const { error: directError } = await a.client.from("proposals").insert(proposal("[Prueba] sexta propuesta"));
check(
  directError?.message?.includes("monthly_limit_reached"),
  "La base rechaza una sexta propuesta insertada directo por la API",
  directError ? "monthly_limit_reached" : "¡la dejó pasar!",
);

// 2. Varias a la vez (simula doble clic / varias pestañas)
const burst = await Promise.all(
  [1, 2, 3].map((n) => a.client.from("proposals").insert(proposal(`[Prueba] simultánea ${n}`))),
);
const burstPassed = burst.filter((r) => !r.error).length;
check(burstPassed === 0, "Tampoco pasan 3 intentos simultáneos", `${burstPassed} pasaron`);

// 3. Inventar una fecha del mes pasado para que "no cuente"
const { error: dateError } = await a.client
  .from("proposals")
  .insert({ ...proposal("[Prueba] fecha vieja"), created_at: "2020-01-01T00:00:00Z" });
check(dateError?.code === "42501", "No puede elegir la fecha de creación", dateError ? "permission denied" : "¡pudo!");

// 4. Borrar propuestas para "liberar" cupo
const { error: deleteError } = await a.client.from("proposals").delete().eq("user_id", a.id);
check(deleteError?.code === "42501", "No puede borrar propuestas para liberar cupo", deleteError ? "permission denied" : "¡pudo!");

// 5. Pasarse a Pro solo
const { error: planError } = await a.client.from("profiles").update({ plan: "pro" }).eq("id", a.id);
check(planError?.code === "42501", "No puede cambiarse el plan a Pro", planError ? "permission denied" : "¡pudo!");

const { data: usedAfter } = await a.client.rpc("proposals_used_this_month");
check(usedAfter === usedA, "Su uso del mes no cambió", `${usedAfter} usadas`);

// --- Cuenta B: no se ve afectada ---
console.log("\nCuenta B:");
check(usedB < 5, "Tiene cupo disponible (el límite es por cuenta)", `${usedB} usadas, le quedan ${5 - usedB}`);
const { data: visible } = await b.client.from("proposals").select("user_id");
check((visible ?? []).every((p) => p.user_id === b.id), "No ve ninguna propuesta de A", `ve ${visible?.length ?? 0}, todas propias`);

// scope "local": cierra solo la sesión de este script. Sin esto, signOut() cierra
// la sesión de la cuenta en todos lados, incluido tu navegador.
await signOutBoth();

console.log(`\nResultado: ${passed} pruebas OK, ${failed} fallidas.`);
console.log(failed === 0 ? "El límite se cumple en la base y no se puede saltear. 🔒" : "Hay fallas: pasame esta salida.");
process.exit(failed === 0 ? 0 : 1);
