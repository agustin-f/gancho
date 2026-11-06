import "server-only";
import { connection } from "next/server";
import { createClient } from "@/lib/supabase/server";

export type CurrentUser = {
  id: string;
  email: string;
  name: string;
};

/**
 * Devuelve el usuario logueado o null. Única puerta de entrada a "quién es".
 *
 * Usa getUser(), que le pregunta al servidor de Supabase si la sesión sigue
 * siendo válida (por ejemplo, detecta una cuenta borrada o una sesión cerrada
 * en otro lado). Es la verificación más estricta, por eso va acá y no en el proxy.
 */
export async function getCurrentUser(): Promise<CurrentUser | null> {
  // Siempre en el momento del request (nunca prerenderizado): depende de la
  // sesión y de la hora actual (vencimiento de tokens).
  await connection();
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return null;

  // RLS garantiza que esta consulta solo puede devolver el perfil propio
  const { data: profile } = await supabase
    .from("profiles")
    .select("name")
    .eq("id", user.id)
    .maybeSingle();

  return { id: user.id, email: user.email ?? "", name: profile?.name ?? "" };
}

/** Cuánto tiempo después de abrir el link se puede elegir la contraseña nueva */
const RECOVERY_WINDOW_SECONDS = 30 * 60;

/**
 * ¿La sesión actual viene de un link de recuperación de contraseña, abierto
 * hace menos de 30 minutos? Devuelve el email o null.
 *
 * No alcanza con "tener sesión": así, alguien que encuentra una compu con la
 * sesión abierta no puede cambiar la contraseña entrando directo a /restablecer.
 *
 * La prueba está en el claim "amr" (cómo se autenticó el usuario) del token.
 * El token está firmado por Supabase y getClaims() verifica esa firma, así que
 * esta marca no se puede inventar ni editar desde el navegador.
 */
export async function getRecoverySession(): Promise<{ email: string } | null> {
  await connection();
  const supabase = await createClient();
  const { data, error } = await supabase.auth.getClaims();
  if (error || !data?.claims) return null;

  const now = Math.floor(Date.now() / 1000);
  const fromRecoveryLink = (data.claims.amr ?? []).some((entry) =>
    typeof entry === "string"
      ? entry === "recovery"
      : entry.method === "recovery" && now - entry.timestamp < RECOVERY_WINDOW_SECONDS,
  );

  return fromRecoveryLink ? { email: String(data.claims.email ?? "") } : null;
}
