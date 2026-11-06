import { notFound } from "next/navigation";
import { connection } from "next/server";
import { Suspense } from "react";
import { AppShell } from "@/components/app/AppShell";
import { DashboardView } from "@/components/app/DashboardView";
import { Generator } from "@/components/app/Generator";
import { MobileMenu } from "@/components/app/MobileMenu";
import { getUsage } from "@/lib/plans";
import type { AccountSnapshot, ProposalSummary } from "@/lib/proposals";

/**
 * Vista previa de la app con datos de ejemplo (solo en desarrollo: /dev da 404 en producción).
 * Sirve para revisar el diseño sin iniciar sesión ni tocar la base.
 *   /dev/app/panel · /dev/app/panel-vacio · /dev/app/nueva · /dev/app/nueva-resultado · /dev/app/nueva-limite
 */

const hoursAgo = (h: number) => new Date(Date.now() - h * 3600_000).toISOString();

const account = (used: number): AccountSnapshot => ({
  name: "Agustin Farisano",
  email: "agustin@ejemplo.com",
  usage: getUsage("free", used),
});

const recent = (): ProposalSummary[] => [
  { id: "00000000-0000-4000-8000-000000000001", project_title: "Rediseño app de reservas", client_name: "Laura", status: "borrador", created_at: hoursAgo(2) },
  { id: "00000000-0000-4000-8000-000000000002", project_title: "EcoRuta Medellín", client_name: "Pedro", status: "enviada", created_at: hoursAgo(26) },
  { id: "00000000-0000-4000-8000-000000000003", project_title: "Plataforma cultural Shipibo-Konibo", client_name: "Nils", status: "enviada", created_at: hoursAgo(80) },
  { id: "00000000-0000-4000-8000-000000000004", project_title: "Tienda online de cosmética", client_name: "Camila", status: "ganada", created_at: hoursAgo(220) },
  { id: "00000000-0000-4000-8000-000000000005", project_title: "Identidad para estudio contable", client_name: "Diego", status: "enviada", created_at: hoursAgo(380) },
];

const DESCRIPTION =
  "Buscamos un diseñador UX/UI para rediseñar la app de reservas de nuestra cadena de gimnasios. Muchos socios abandonan al momento de pagar la clase y recepción recibe demasiadas consultas por WhatsApp. Necesitamos un flujo más simple y un prototipo para validar con usuarios.";

const RESULT = {
  id: "00000000-0000-4000-8000-000000000001",
  title: "Rediseño de app de reservas",
  client: "Laura",
  budget: "USD 800",
  hook: "Laura, tu app de reservas pierde socios justo en el paso de pago. Puedo rediseñar ese flujo para que reservar una clase tome menos de un minuto.",
  understanding:
    "Entiendo que el objetivo es reducir abandonos y que recepción deje de resolver por WhatsApp lo que la app debería resolver sola. ¿Tenés datos de en qué pantalla se caen las reservas hoy?",
  solution:
    "Propongo auditar el flujo actual, prototipar en Figma y validarlo con 5 socios. Tengo más de 5 años en UX/UI y co-creé un design system en una aseguradora. Entrego diseño final, prototipo y guía de componentes en 3 semanas, por USD 800.",
  closing:
    "Si te parece, seguimos conversando por acá y ajustamos el alcance. En mi perfil vas a encontrar más proyectos de producto digital.",
  text: "",
  words: 168,
};

async function Preview({ params }: Pick<PageProps<"/dev/app/[vista]">, "params">) {
  await connection();
  const { vista } = await params;
  const values = { description: DESCRIPTION, client: "Laura", budget: "USD 800", tone: "profesional" as const };

  const views: Record<string, { path: string; used: number; body: React.ReactNode }> = {
    panel: { path: "/panel", used: 3, body: <DashboardView account={account(3)} recent={recent()} /> },
    "panel-vacio": { path: "/panel", used: 0, body: <DashboardView account={account(0)} recent={[]} /> },
    nueva: { path: "/nueva", used: 3, body: <Generator initialRemaining={2} limit={5} /> },
    "nueva-resultado": {
      path: "/nueva",
      used: 3,
      body: (
        <Generator
          initialRemaining={2}
          limit={5}
          previewState={{ remaining: 2, values, result: { ...RESULT, text: [RESULT.hook, RESULT.understanding, RESULT.solution, RESULT.closing].join("\n\n") } }}
        />
      ),
    },
    "nueva-limite": {
      path: "/nueva",
      used: 5,
      body: <Generator initialRemaining={0} limit={5} previewState={{ remaining: 0, limitReached: true, values }} />,
    },
  };

  const view = views[vista];
  if (!view) notFound();
  const acc = account(view.used);

  return (
    <AppShell
      account={acc}
      currentPath={view.path}
      mobileAccount={<MobileMenu name={acc.name} email={acc.email} />}
    >
      {view.body}
    </AppShell>
  );
}

export default function DevAppPreview({ params }: PageProps<"/dev/app/[vista]">) {
  return (
    <Suspense>
      <Preview params={params} />
    </Suspense>
  );
}
