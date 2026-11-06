// Verificación de aislamiento entre usuarios (RLS + GRANT).
//
// Entra con DOS cuentas reales usando solo la clave PÚBLICA, igual que podría
// hacerlo cualquier persona registrada con malas intenciones, y prueba:
// ver, modificar y crear datos de la otra cuenta, y cambiarse el plan.
//
// Uso (en tu terminal, no hace falta el servidor de Next):
//   npm run verificar:rls
//
// Las contraseñas se piden por teclado y no se guardan en ningún lado.
// Deja UNA propuesta de prueba por cuenta (no se pueden borrar desde la app;
// si querés, borralas desde el Table Editor de Supabase).

import { createClient } from "@supabase/supabase-js";
import { createInterface } from "node:readline";

const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
const key = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;
if (!url || !key) {
  console.error("Faltan las variables de .env.local (corré: npm run verificar:rls)");
  process.exit(1);
}

// ---------- entrada por teclado (la contraseña no se muestra) ----------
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

// ---------- resultados ----------
let passed = 0;
let failed = 0;
function check(ok, description, detail = "") {
  if (ok) passed++;
  else failed++;
  console.log(`  ${ok ? "✅" : "❌"} ${description}${detail ? `  (${detail})` : ""}`);
}
const denied = (error) => error?.code === "42501"; // permission denied

async function signIn(label) {
  console.log(`\nCuenta ${label}`);
  const email = await ask("  Email: ");
  const password = await ask("  Contraseña: ", { hidden: true });
  // Cliente separado por cuenta: cada uno tiene su propia sesión
  const client = createClient(url, key, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
  const { data, error } = await client.auth.signInWithPassword({ email, password });
  if (error) {
    console.error(`  No se pudo ingresar con ${label}: ${error.message}`);
    process.exit(1);
  }
  console.log(`  Sesión iniciada (${email})`);
  return { label, client, id: data.user.id };
}

// Cada cuenta crea una propuesta propia (para tener algo que "robar")
async function createOwnProposal(user) {
  const { data, error } = await user.client
    .from("proposals")
    .insert({
      project_title: `[Prueba de aislamiento] Propuesta de la cuenta ${user.label}`,
      client_name: "Cliente de prueba",
      budget: "USD 100",
      project_description: "Descripción de prueba.",
      proposal_text: "Texto de prueba.",
    })
    .select("id, user_id")
    .single();
  check(!error && data?.user_id === user.id, `${user.label} puede crear una propuesta propia`, error?.message);
  return data?.id;
}

async function attack(me, other, otherProposalId) {
  console.log(`\nComo ${me.label}, intentando acceder a lo de ${other.label}:`);

  // 1. Leer propuestas: solo deben volver las propias
  const { data: proposals } = await me.client.from("proposals").select("id, user_id");
  const foreign = (proposals ?? []).filter((p) => p.user_id !== me.id).length;
  check(foreign === 0, `Al listar propuestas no ve ninguna de ${other.label}`, `ve ${proposals?.length ?? 0} propias, ${foreign} ajenas`);

  // 2. Pedir directamente la propuesta del otro por su id
  const { data: direct } = await me.client.from("proposals").select("*").eq("id", otherProposalId);
  check((direct ?? []).length === 0, `Pidiendo la propuesta de ${other.label} por id no obtiene nada`);

  // 3. Modificar la propuesta del otro
  const { data: updated } = await me.client
    .from("proposals")
    .update({ proposal_text: "hackeado" })
    .eq("id", otherProposalId)
    .select("id");
  check((updated ?? []).length === 0, `No puede modificar la propuesta de ${other.label}`, "0 filas afectadas");

  // 4. Crear una propuesta a nombre del otro
  const { error: insertForeignError } = await me.client.from("proposals").insert({
    user_id: other.id,
    project_title: "intruso",
    project_description: "x",
    proposal_text: "x",
  });
  check(Boolean(insertForeignError), `No puede crear propuestas a nombre de ${other.label}`, insertForeignError?.code === "42501" ? "permission denied" : insertForeignError?.message);

  // 5. Ver el perfil del otro
  const { data: profiles } = await me.client.from("profiles").select("id, name, plan");
  const foreignProfiles = (profiles ?? []).filter((p) => p.id !== me.id).length;
  check(foreignProfiles === 0, `No ve el perfil (nombre, plan) de ${other.label}`, `ve ${profiles?.length ?? 0} perfil(es), todos propios`);

  // 6. Borrar propuestas (ni siquiera las propias: protege el límite mensual)
  const { error: deleteError } = await me.client.from("proposals").delete().eq("user_id", me.id);
  check(denied(deleteError), "No puede borrar propuestas", deleteError ? "permission denied" : "¡pudo borrar!");
}

async function planIsLocked(me) {
  console.log(`\nComo ${me.label}, intentando cambiarse el plan:`);

  const { error } = await me.client.from("profiles").update({ plan: "pro" }).eq("id", me.id);
  check(denied(error), "No puede pasarse a Pro desde el frontend", error ? "permission denied" : "¡pudo cambiarlo!");

  const { data: profile } = await me.client.from("profiles").select("name, plan").eq("id", me.id).single();
  check(profile?.plan === "free", "Su plan sigue siendo free", `plan = ${profile?.plan}`);

  // Sí puede editar su nombre (lo reescribimos igual, sin cambiar nada)
  const { error: nameError } = await me.client
    .from("profiles")
    .update({ name: profile?.name ?? "" })
    .eq("id", me.id);
  check(!nameError, "Sí puede editar su propio nombre", nameError?.message);

  const { data: used, error: usedError } = await me.client.rpc("proposals_used_this_month");
  check(!usedError && used >= 1, "Ve su uso del mes (solo cuenta las propias)", `${used} propuesta(s)`);
}

async function anonymousIsLocked() {
  console.log("\nComo visitante sin sesión:");
  const anon = createClient(url, key, { auth: { persistSession: false } });
  const { error: e1 } = await anon.from("proposals").select("id");
  check(denied(e1), "No puede leer propuestas", "permission denied");
  const { error: e2 } = await anon.from("profiles").select("id");
  check(denied(e2), "No puede leer perfiles", "permission denied");
}

// ---------- ejecución ----------
console.log("Verificación de aislamiento entre cuentas de Gancho");
const a = await signIn("A");
const b = await signIn("B");
if (a.id === b.id) {
  console.error("\nIngresaste dos veces con la misma cuenta. Usá dos cuentas distintas.");
  process.exit(1);
}

console.log("\nPreparación:");
const proposalA = await createOwnProposal(a);
const proposalB = await createOwnProposal(b);

await attack(a, b, proposalB);
await attack(b, a, proposalA);
await planIsLocked(a);
await planIsLocked(b);
await anonymousIsLocked();

// scope "local": cierra solo la sesión de este script. Sin esto, signOut() cierra
// la sesión de la cuenta en todos lados, incluido tu navegador.
await a.client.auth.signOut({ scope: "local" });
await b.client.auth.signOut({ scope: "local" });

console.log(`\nResultado: ${passed} pruebas OK, ${failed} fallidas.`);
console.log(failed === 0 ? "Cada cuenta solo puede ver y modificar sus propios datos. 🔒" : "Hay fallas: pasame esta salida.");
process.exit(failed === 0 ? 0 : 1);
