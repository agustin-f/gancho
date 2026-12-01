import { NextResponse } from "next/server";
import { createAdminClient } from "@/lib/supabase/admin";

/**
 * Mantiene activo el proyecto de Supabase.
 *
 * En el plan gratis, Supabase pausa el proyecto tras ~7 días sin actividad.
 * Vercel Cron llama a esta ruta una vez por día (ver vercel.json) y hace una
 * consulta mínima a la base: solo cuenta filas, no lee ni escribe datos.
 *
 * Seguridad: si existe la variable CRON_SECRET, Vercel manda
 * "Authorization: Bearer <CRON_SECRET>" y la ruta rechaza cualquier otra llamada.
 */
export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  const secret = process.env.CRON_SECRET;
  if (secret && request.headers.get("authorization") !== `Bearer ${secret}`) {
    return NextResponse.json({ ok: false }, { status: 401 });
  }

  const admin = createAdminClient();
  const { error } = await admin
    .from("stripe_events")
    .select("id", { count: "exact", head: true });

  if (error) {
    console.error("[keepalive] error al consultar Supabase:", error.message);
    return NextResponse.json({ ok: false }, { status: 500 });
  }

  return NextResponse.json({ ok: true, at: new Date().toISOString() });
}
