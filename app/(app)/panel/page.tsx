import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { Suspense } from "react";
import { DashboardView } from "@/components/app/DashboardView";
import { FormNotice } from "@/components/auth/FormNotice";
import { getAccountSnapshot, listProposals } from "@/lib/proposals";

export const metadata: Metadata = {
  title: "Panel · Gancho",
  robots: { index: false },
};

const NOTICES: Record<string, string> = {
  contrasena: "Contraseña actualizada. Cerramos tu sesión en los demás dispositivos.",
};

/** Aviso que llega por la URL (ej. ?aviso=contrasena). Solo textos propios. */
async function Notice({ searchParams }: Pick<PageProps<"/panel">, "searchParams">) {
  const { aviso } = await searchParams;
  const message = typeof aviso === "string" ? NOTICES[aviso] : undefined;
  if (!message) return null;
  return (
    <div className="mb-6 max-w-[560px]">
      <FormNotice message={message} />
    </div>
  );
}

async function Dashboard() {
  const [account, recent] = await Promise.all([getAccountSnapshot(), listProposals(5)]);
  // Segunda barrera (la primera es el proxy)
  // Sesión inválida: pasar por /auth/sesion-vencida (borra cookies) evita un bucle con el proxy
  if (!account) redirect("/auth/sesion-vencida");
  return <DashboardView account={account} recent={recent} />;
}

export default function PanelPage({ searchParams }: PageProps<"/panel">) {
  return (
    <>
      <Suspense fallback={null}>
        <Notice searchParams={searchParams} />
      </Suspense>
      <Suspense fallback={<p className="text-body text-text-muted">Cargando tu panel…</p>}>
        <Dashboard />
      </Suspense>
    </>
  );
}
