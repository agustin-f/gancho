import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";
import { getSupabaseConfig } from "./config";

/** Rutas que requieren sesión, y a dónde mandar a quien no la tiene. */
const PROTECTED: Record<string, string> = {
  "/panel": "/login",
  "/nueva": "/login",
  "/historial": "/login",
  "/propuestas": "/login",
  "/plan": "/login",
  // Además de sesión, /restablecer exige que venga de un link de recuperación
  // (eso lo verifica la página, que puede leer el detalle del token).
  "/restablecer": "/recuperar?error=sin-link",
};
/** Rutas que no tienen sentido con sesión iniciada (te manda al panel). */
const GUEST_ONLY = ["/login", "/registro", "/recuperar"];

const matches = (path: string, list: string[]) =>
  list.some((p) => path === p || path.startsWith(`${p}/`));

/**
 * Corre antes de cada request:
 * 1. Renueva la sesión si el token está por vencer y guarda las cookies nuevas.
 * 2. Redirige según haya sesión o no.
 *
 * Es una primera barrera (rápida). La verificación definitiva se repite en el
 * servidor, al lado de los datos: en /panel y en cada Server Action.
 */
export async function updateSession(request: NextRequest) {
  // Si Supabase no reconoce /auth/confirm como Redirect URL, vuelve a la
  // Site URL (la home) con el código o el error: lo pasamos a /auth/confirm.
  const params = request.nextUrl.searchParams;
  if (request.nextUrl.pathname === "/" && (params.has("code") || params.has("error_code"))) {
    const target = request.nextUrl.clone();
    target.pathname = "/auth/confirm";
    return NextResponse.redirect(target);
  }

  const { url, key } = getSupabaseConfig();
  let response = NextResponse.next({ request });

  const supabase = createServerClient(url, key, {
    cookies: {
      getAll() {
        return request.cookies.getAll();
      },
      setAll(cookiesToSet, headers) {
        cookiesToSet.forEach(({ name, value }) => request.cookies.set(name, value));
        response = NextResponse.next({ request });
        cookiesToSet.forEach(({ name, value, options }) =>
          response.cookies.set(name, value, options),
        );
        // Evita que un CDN cachee una respuesta con cookies de sesión
        Object.entries(headers).forEach(([k, v]) => response.headers.set(k, v));
      },
    },
  });

  // getClaims verifica la firma del token (no confía en la cookie a ciegas).
  // No meter código entre createServerClient y esta llamada.
  const { data } = await supabase.auth.getClaims();
  const isLoggedIn = Boolean(data?.claims?.sub);
  const path = request.nextUrl.pathname;

  const redirectTo = (destination: string) => {
    const [pathname, search = ""] = destination.split("?");
    const target = request.nextUrl.clone();
    target.pathname = pathname;
    target.search = search;
    const redirect = NextResponse.redirect(target);
    // Conservamos las cookies renovadas para no perder la sesión en el salto
    response.cookies.getAll().forEach((c) => redirect.cookies.set(c));
    return redirect;
  };

  const protectedRoute = Object.keys(PROTECTED).find((p) => matches(path, [p]));
  if (!isLoggedIn && protectedRoute) return redirectTo(PROTECTED[protectedRoute]);
  if (isLoggedIn && matches(path, GUEST_ONLY)) return redirectTo("/panel");

  return response;
}
