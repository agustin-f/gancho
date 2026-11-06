import "server-only";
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
