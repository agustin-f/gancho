/**
 * Las dos variables PÚBLICAS de Supabase (prefijo NEXT_PUBLIC_).
 * Son seguras en el navegador: solo permiten lo que habilitan los GRANT y RLS.
 * La clave secreta NO se lee en ningún lado de la app.
 */
export function getSupabaseConfig() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;

  if (!url || !key) {
    throw new Error(
      "Faltan NEXT_PUBLIC_SUPABASE_URL o NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY. " +
        "Copiá .env.example como .env.local y completalas.",
    );
  }

  return { url, key };
}
