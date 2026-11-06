import "server-only";
import { connection } from "next/server";
import { cache } from "react";
import { getUsage, type Plan, type Usage } from "@/lib/plans";
import { createClient } from "@/lib/supabase/server";

/**
 * Lecturas de propuestas y uso del usuario logueado.
 * Todas usan la sesión del usuario: RLS garantiza que solo vuelven sus filas,
 * aunque acá no filtráramos por user_id.
 */

export type ProposalStatus = "borrador" | "enviada" | "ganada";
export type Tone = "profesional" | "cercano" | "directo";

export const STATUS_LABEL: Record<ProposalStatus, string> = {
  borrador: "Borrador",
  enviada: "Enviada",
  ganada: "Ganada",
};

export const TONE_LABEL: Record<Tone, string> = {
  profesional: "Profesional",
  cercano: "Cercano",
  directo: "Directo",
};

export type ProposalSummary = {
  id: string;
  project_title: string;
  client_name: string | null;
  status: ProposalStatus;
  created_at: string;
};

export type Proposal = ProposalSummary & {
  budget: string | null;
  tone: Tone;
  project_description: string;
  hook: string;
  understanding: string;
  solution: string;
  closing: string;
  proposal_text: string;
};

const SUMMARY_COLUMNS = "id, project_title, client_name, status, created_at";

export type AccountSnapshot = {
  name: string;
  email: string;
  usage: Usage;
};

/**
 * Nombre, plan y uso del mes. null si no hay sesión.
 * cache(): la sidebar, la barra mobile y la página la piden en el mismo
 * request; así se consulta a Supabase una sola vez.
 */
export const getAccountSnapshot = cache(async (): Promise<AccountSnapshot | null> => {
  await connection();
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return null;

  const [{ data: profile }, { data: used }] = await Promise.all([
    supabase.from("profiles").select("name, plan").eq("id", user.id).maybeSingle(),
    supabase.rpc("proposals_used_this_month"),
  ]);

  return {
    name: profile?.name ?? "",
    email: user.email ?? "",
    usage: getUsage((profile?.plan as Plan) ?? "free", Number(used ?? 0)),
  };
});

export async function listProposals(limit?: number): Promise<ProposalSummary[]> {
  await connection();
  const supabase = await createClient();
  let query = supabase
    .from("proposals")
    .select(SUMMARY_COLUMNS)
    .order("created_at", { ascending: false });
  if (limit) query = query.limit(limit);
  const { data, error } = await query;
  if (error) console.error("[listProposals]", error.code, error.message);
  return (data ?? []) as ProposalSummary[];
}

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

/** Una propuesta del usuario, o null si no existe o es de otra cuenta (RLS). */
export async function getProposal(id: string): Promise<Proposal | null> {
  if (!UUID.test(id)) return null;
  await connection();
  const supabase = await createClient();
  const { data } = await supabase
    .from("proposals")
    .select(
      `${SUMMARY_COLUMNS}, budget, tone, project_description, hook, understanding, solution, closing, proposal_text`,
    )
    .eq("id", id)
    .maybeSingle();
  return (data as Proposal | null) ?? null;
}

/** Texto completo para copiar: los 4 párrafos separados por una línea en blanco */
export function joinBlocks(p: Pick<Proposal, "hook" | "understanding" | "solution" | "closing">) {
  return [p.hook, p.understanding, p.solution, p.closing].filter(Boolean).join("\n\n");
}

export function countWords(text: string) {
  return text.trim() ? text.trim().split(/\s+/).length : 0;
}
