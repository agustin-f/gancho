"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import type { ProposalStatus } from "@/lib/proposals";
import { createClient } from "@/lib/supabase/server";

const STATUSES: ProposalStatus[] = ["borrador", "enviada", "ganada"];

/**
 * Cambia el estado de una propuesta. Solo puede tocar la columna status
 * (GRANT) y solo de propuestas propias (RLS): si el id es de otra cuenta,
 * el UPDATE no afecta ninguna fila.
 */
export async function updateStatus(formData: FormData) {
  const id = String(formData.get("id") ?? "");
  const status = String(formData.get("status") ?? "") as ProposalStatus;
  if (!STATUSES.includes(status)) return;

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect("/auth/sesion-vencida");

  const { error } = await supabase.from("proposals").update({ status }).eq("id", id);
  if (error) console.error("[updateStatus]", error.code, error.message);

  revalidatePath(`/propuestas/${id}`);
}
