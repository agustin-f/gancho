"use server";

import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";

/**
 * Server Actions: corren SOLO en el servidor. El navegador manda el formulario
 * y recibe un resultado; nunca ve este código ni habla directo con Supabase.
 */

export type AuthFormState = {
  error?: string;
  /** Errores por campo, para mostrarlos debajo de cada input */
  fieldErrors?: Partial<Record<"name" | "email" | "password", string>>;
  /** Para no vaciar el formulario si hay error (nunca devolvemos la contraseña) */
  values?: { name?: string; email?: string };
  /** Registro OK con confirmación pendiente */
  sentTo?: string;
};

const MIN_PASSWORD = 8;
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const text = (formData: FormData, key: string) => {
  const v = formData.get(key);
  return typeof v === "string" ? v.trim() : "";
};

const RATE_LIMIT = "Hubo demasiados intentos. Esperá unos minutos y probá de nuevo.";
const GENERIC = "Algo salió mal. Probá de nuevo en un rato.";

export async function login(_prev: AuthFormState, formData: FormData): Promise<AuthFormState> {
  const email = text(formData, "email").toLowerCase();
  const password = String(formData.get("password") ?? "");

  const fieldErrors: AuthFormState["fieldErrors"] = {};
  if (!EMAIL_RE.test(email)) fieldErrors.email = "Ingresá un email válido.";
  if (!password) fieldErrors.password = "Ingresá tu contraseña.";
  if (Object.keys(fieldErrors).length) return { fieldErrors, values: { email } };

  const supabase = await createClient();
  const { error } = await supabase.auth.signInWithPassword({ email, password });

  if (error) {
    const messages: Record<string, string> = {
      // Mismo mensaje si el email no existe o si la contraseña está mal:
      // así nadie puede averiguar qué emails tienen cuenta.
      invalid_credentials: "El email o la contraseña no son correctos.",
      email_not_confirmed:
        "Todavía no confirmaste tu email. Buscá el link que te mandamos (revisá también spam).",
      over_request_rate_limit: RATE_LIMIT,
    };
    if (!error.code || !messages[error.code]) console.error("[login]", error.code, error.message);
    return { error: messages[error.code ?? ""] ?? GENERIC, values: { email } };
  }

  redirect("/panel");
}

export async function signup(_prev: AuthFormState, formData: FormData): Promise<AuthFormState> {
  const name = text(formData, "name");
  const email = text(formData, "email").toLowerCase();
  const password = String(formData.get("password") ?? "");
  const values = { name, email };

  // Validamos en el servidor aunque el navegador ya valide: el navegador se puede saltear.
  const fieldErrors: AuthFormState["fieldErrors"] = {};
  if (!name) fieldErrors.name = "Contanos cómo te llamás.";
  else if (name.length > 80) fieldErrors.name = "Usá 80 caracteres como máximo.";
  if (!EMAIL_RE.test(email)) fieldErrors.email = "Ingresá un email válido.";
  if (password.length < MIN_PASSWORD)
    fieldErrors.password = `Usá al menos ${MIN_PASSWORD} caracteres.`;
  else if (password.length > 72) fieldErrors.password = "Usá 72 caracteres como máximo.";
  if (Object.keys(fieldErrors).length) return { fieldErrors, values };

  // A dónde vuelve el link de confirmación. Supabase solo acepta URLs que
  // estén en su lista de "Redirect URLs", así que no se puede desviar a otro sitio.
  const origin = (await headers()).get("origin") ?? "http://localhost:3100";

  const supabase = await createClient();
  const { data, error } = await supabase.auth.signUp({
    email,
    password,
    options: {
      // Lo lee el trigger de la base para crear el perfil
      data: { name },
      emailRedirectTo: `${origin}/auth/confirm`,
    },
  });

  if (error) {
    const messages: Record<string, string> = {
      weak_password: "Esa contraseña es muy fácil de adivinar. Probá con otra más larga.",
      email_address_invalid: "Revisá el email: parece que no es válido.",
      over_email_send_rate_limit: RATE_LIMIT,
      over_request_rate_limit: RATE_LIMIT,
      // Solo aparece si se desactiva la confirmación por email
      user_already_exists: "Ya hay una cuenta con ese email. Probá ingresar.",
    };
    if (!error.code || !messages[error.code]) console.error("[signup]", error.code, error.message);
    return { error: messages[error.code ?? ""] ?? GENERIC, values };
  }

  // Si el proyecto no exige confirmar el email, ya hay sesión: directo al panel.
  if (data.session) redirect("/panel");

  // Con confirmación activada, Supabase responde igual exista o no la cuenta
  // (para no revelar qué emails están registrados). Mostramos el mismo mensaje.
  return { sentTo: email };
}

export async function logout() {
  const supabase = await createClient();
  await supabase.auth.signOut();
  redirect("/login");
}
