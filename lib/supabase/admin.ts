import "server-only";
import { createClient } from "@supabase/supabase-js";
import { getSupabaseConfig } from "./config";

/**
 * Cliente de Supabase con la clave SECRETA (rol service_role).
 *
 * ⚠️ Saltea RLS. Por eso:
 *   - "server-only": si algún código del navegador lo importa, el build falla.
 *   - La variable no tiene el prefijo NEXT_PUBLIC_: Next nunca la manda al navegador.
 *   - Se usa en dos lugares: el webhook de Stripe (cambiar el plan) y la creación
 *     del cliente de Stripe (guardar su id). Nada más.
 *   - En la base, service_role solo tiene permiso sobre las tablas de facturación
 *     y la columna plan de profiles (ver migración 20261106200608_pagos_stripe.sql).
 */
export function createAdminClient() {
  const { url } = getSupabaseConfig();
  const secret = process.env.SUPABASE_SECRET_KEY;
  if (!secret) throw new Error("Falta SUPABASE_SECRET_KEY en .env.local (solo servidor).");

  return createClient(url, secret, {
    // Sin sesión de usuario: es el servidor actuando por su cuenta
    auth: { persistSession: false, autoRefreshToken: false },
  });
}
