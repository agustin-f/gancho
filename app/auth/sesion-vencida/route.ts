import { NextResponse, type NextRequest } from "next/server";
import { createClient } from "@/lib/supabase/server";

/**
 * Limpia una sesión que ya no es válida y manda a /login.
 *
 * Por qué existe: el proxy verifica el token localmente (getClaims, rápido),
 * pero las páginas le preguntan a Supabase (getUser, estricto). Si la sesión
 * se revocó en Supabase (por ejemplo, "cerrar sesión en todos lados"), el token
 * sigue teniendo firma válida hasta que vence: el proxy diría "logueado" y la
 * página "no logueado", y rebotarían entre /panel y /login para siempre.
 *
 * Las páginas no pueden borrar cookies, pero un Route Handler sí. Al borrarlas,
 * el proxy y la página vuelven a estar de acuerdo y se corta el bucle.
 */
export async function GET(request: NextRequest) {
  const supabase = await createClient();
  // scope "local": solo borra la sesión de este navegador. Si Supabase ya no la
  // reconoce, igual limpia las cookies (ignora ese error).
  await supabase.auth.signOut({ scope: "local" });

  const target = request.nextUrl.clone();
  target.pathname = "/login";
  target.search = "?error=sesion";
  return NextResponse.redirect(target);
}
