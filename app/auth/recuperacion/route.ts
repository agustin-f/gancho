import { NextResponse, type NextRequest } from "next/server";
import { createClient } from "@/lib/supabase/server";

/**
 * Destino del link del email "Reset password" (plantilla por defecto).
 *
 * El link pasa primero por Supabase, que valida el token y redirige acá con:
 *   ?code=…                              → canjeamos el código por una sesión de recuperación
 *   ?error=…&error_code=otp_expired&…    → link vencido o ya usado
 *
 * El canje necesita una cookie ("code verifier") guardada en el navegador donde
 * se pidió el link. Si se abre en otro navegador o dispositivo, no se puede
 * iniciar la sesión de recuperación: hay que abrirlo donde se pidió.
 *
 * Destinos fijos (no se toman de la URL) para evitar redirecciones abiertas.
 */
export async function GET(request: NextRequest) {
  const params = request.nextUrl.searchParams;
  const go = (pathname: string, query?: Record<string, string>) => {
    const target = request.nextUrl.clone();
    target.pathname = pathname;
    target.search = new URLSearchParams(query).toString();
    return NextResponse.redirect(target);
  };

  const errorCode = params.get("error_code") ?? params.get("error");
  if (errorCode) {
    console.error("[auth/recuperacion]", errorCode, params.get("error_description"));
    return go("/recuperar", { error: errorCode === "otp_expired" ? "link-vencido" : "link-invalido" });
  }

  const code = params.get("code");
  if (!code) return go("/recuperar", { error: "link-invalido" });

  const supabase = await createClient();
  const { data, error } = await supabase.auth.exchangeCodeForSession(code);

  if (error) {
    console.error("[auth/recuperacion]", error.code, error.message);
    return go("/recuperar", {
      error: error.code === "pkce_code_verifier_not_found" ? "otro-navegador" : "link-vencido",
    });
  }

  // TEMPORAL (para la primera prueba): confirma cómo marca Supabase esta sesión.
  // Solo muestra los nombres de los métodos, nunca tokens. Se borra después de verificarlo.
  if (process.env.NODE_ENV === "development") {
    const { data: claims } = await supabase.auth.getClaims();
    const methods = (claims?.claims.amr ?? []).map((e) => (typeof e === "string" ? e : e.method));
    console.info("[auth/recuperacion] amr:", methods.join(", ") || "(vacío)", "| user:", Boolean(data.user));
  }

  return go("/restablecer");
}
