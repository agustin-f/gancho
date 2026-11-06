import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { Suspense } from "react";
import { Generator } from "@/components/app/Generator";
import { getAccountSnapshot } from "@/lib/proposals";

export const metadata: Metadata = {
  title: "Nueva propuesta · Gancho",
  robots: { index: false },
};

async function GeneratorWithUsage() {
  const account = await getAccountSnapshot();
  // Sesión inválida: pasar por /auth/sesion-vencida (borra cookies) evita un bucle con el proxy
  if (!account) redirect("/auth/sesion-vencida");
  return <Generator initialRemaining={account.usage.remaining} limit={account.usage.limit} />;
}

export default function NuevaPage() {
  return (
    <Suspense fallback={<p className="text-body text-text-muted">Cargando…</p>}>
      <GeneratorWithUsage />
    </Suspense>
  );
}
