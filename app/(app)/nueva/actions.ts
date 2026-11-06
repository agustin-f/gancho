"use server";

import { refresh } from "next/cache";
import { redirect } from "next/navigation";
import { generateProposal, type Tone } from "@/lib/generator";
import { getAccountSnapshot } from "@/lib/proposals";
import { createClient } from "@/lib/supabase/server";

export type GeneratedResult = {
  id: string;
  title: string;
  client: string;
  budget: string;
  hook: string;
  understanding: string;
  solution: string;
  closing: string;
  text: string;
  words: number;
};

export type GenerateState = {
  error?: string;
  fieldErrors?: Partial<Record<"description" | "client" | "budget" | "tone", string>>;
  /** Lo que escribió el usuario, para no perderlo entre envíos */
  values?: { description: string; client: string; budget: string; tone: Tone };
  /** Llegó al límite del plan gratis */
  limitReached?: boolean;
  /** Propuestas gratis que quedan después de esta (null = ilimitadas) */
  remaining?: number | null;
  result?: GeneratedResult;
};

const TONES: Tone[] = ["profesional", "cercano", "directo"];

const field = (formData: FormData, key: string) => {
  const v = formData.get(key);
  return typeof v === "string" ? v.trim() : "";
};

export async function generate(prev: GenerateState, formData: FormData): Promise<GenerateState> {
  const values = {
    description: field(formData, "description"),
    client: field(formData, "client"),
    budget: field(formData, "budget"),
    tone: (TONES.includes(field(formData, "tone") as Tone) ? field(formData, "tone") : "profesional") as Tone,
  };

  // 1. Sesión (nunca confiar en que la página ya lo verificó)
  const account = await getAccountSnapshot();
  if (!account) redirect("/auth/sesion-vencida");

  // 2. Validación de los datos
  const fieldErrors: GenerateState["fieldErrors"] = {};
  if (values.description.length < 40)
    fieldErrors.description = "Pegá la descripción completa del proyecto (al menos 40 caracteres).";
  else if (values.description.length > 5000)
    fieldErrors.description = "La descripción es muy larga (máximo 5000 caracteres).";
  if (values.client.length > 120) fieldErrors.client = "Usá 120 caracteres como máximo.";
  if (values.budget.length > 60) fieldErrors.budget = "Usá 60 caracteres como máximo.";
  if (Object.keys(fieldErrors).length) {
    return { fieldErrors, values, result: prev.result, remaining: account.usage.remaining };
  }

  // 3. Límite del plan, ANTES de generar (con IA real, esto evita pagar una
  //    generación que después la base va a rechazar). La base lo vuelve a
  //    verificar al guardar, así que esto no se puede saltear.
  if (account.usage.remaining === 0) {
    return { limitReached: true, values, remaining: 0 };
  }

  // 4. Generar (versión demo: plantillas)
  const generated = await generateProposal({
    description: values.description,
    clientName: values.client,
    budget: values.budget,
    tone: values.tone,
  });
  const text = [generated.hook, generated.understanding, generated.solution, generated.closing].join(
    "\n\n",
  );

  // 5. Guardar. user_id, created_at y status los pone la base.
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("proposals")
    .insert({
      project_title: generated.title,
      client_name: values.client || null,
      budget: values.budget || null,
      project_description: values.description,
      tone: values.tone,
      hook: generated.hook,
      understanding: generated.understanding,
      solution: generated.solution,
      closing: generated.closing,
      proposal_text: text,
    })
    .select("id")
    .single();

  if (error) {
    // El trigger de la base frenó el insert: alguien llegó al límite justo ahora
    // (por ejemplo, generando desde dos pestañas a la vez).
    if (error.message?.includes("monthly_limit_reached")) {
      refresh();
      return { limitReached: true, values, remaining: 0 };
    }
    console.error("[generate]", error.code, error.message);
    return {
      error: "No pudimos guardar la propuesta. Probá de nuevo en un rato.",
      values,
      remaining: account.usage.remaining,
    };
  }

  // Vuelve a cargar los datos de la pantalla (sidebar incluida): el layout no
  // se re-renderiza solo, y sin esto mostraría el uso de cuando abriste la página.
  refresh();

  return {
    values,
    remaining: account.usage.remaining === null ? null : account.usage.remaining - 1,
    result: {
      id: data.id,
      title: generated.title,
      client: values.client,
      budget: values.budget,
      hook: generated.hook,
      understanding: generated.understanding,
      solution: generated.solution,
      closing: generated.closing,
      text,
      words: text.split(/\s+/).length,
    },
  };
}
