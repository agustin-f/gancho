import type { EmailOtpType } from "@supabase/supabase-js";
import { NextResponse, type NextRequest } from "next/server";
import { createClient } from "@/lib/supabase/server";

/**
 * Destino del link del email de confirmación.
 *
 * Con la plantilla por defecto de Supabase, el link del email apunta primero a
 * Supabase, que CONFIRMA el email y recién después redirige acá con:
 *   ?code=…                                  → todo bien: canjeamos el código por una sesión
 *   ?error=…&error_code=otp_expired&…        → el link venció o ya se usó
 *
 * El canje del código necesita una cookie ("code verifier") que se guardó en
 * el navegador donde te registraste. Si abrís el email en otro navegador o
 * dispositivo, el canje falla, PERO el email ya quedó confirmado: en ese caso
 * te mandamos a /login para que ingreses con tu contraseña.
 *
 * También acepta ?token_hash=…&type=… por si en el futuro se personaliza la
 * plantilla (requiere SMTP propio).
 *
 * Los destinos son fijos (no se toman de la URL) para evitar redirecciones abiertas.
 */
export async function GET(request: NextRequest) {
  const params = request.nextUrl.searchParams;
  const go = (pathname: string, query?: Record<string, string>) => {
    const target = request.nextUrl.clone();
    target.pathname = pathname;
    target.search = new URLSearchParams(query).toString();
    return NextResponse.redirect(target);
  };

  // 1. Supabase no pudo verificar el link (vencido, ya usado, inválido)
  const errorCode = params.get("error_code") ?? params.get("error");
  if (errorCode) {
    console.error("[auth/confirm]", errorCode, params.get("error_description"));
    return go("/login", { error: errorCode === "otp_expired" ? "link-vencido" : "link" });
  }

  const supabase = await createClient();

  // 2. Formato por defecto: ?code=…
  const code = params.get("code");
  if (code) {
    const { error } = await supabase.auth.exchangeCodeForSession(code);
    if (!error) return go("/panel");

    console.error("[auth/confirm]", error.code, error.message);
    // Llegar con un code significa que Supabase ya confirmó el email.
    // Solo falló iniciar la sesión automática (otro navegador, código vencido).
    return go("/login", { aviso: "confirmado" });
  }

  // 3. Formato con plantilla personalizada: ?token_hash=…&type=…
  const tokenHash = params.get("token_hash");
  const type = params.get("type") as EmailOtpType | null;
  if (tokenHash && type) {
    const { error } = await supabase.auth.verifyOtp({ type, token_hash: tokenHash });
    if (!error) return go("/panel");
    console.error("[auth/confirm]", error.code, error.message);
  }

  return go("/login", { error: "link" });
}
