import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { AuthLayout } from "@/components/auth/AuthLayout";
import { RecoverForm } from "@/components/auth/RecoverForm";

export const metadata: Metadata = {
  title: "Recuperá tu contraseña · Gancho",
};

/** Mensajes que puede traer la URL (solo textos propios, nunca el de la URL) */
const ERRORS: Record<string, string> = {
  "link-vencido": "Ese link venció o ya se usó. Pedí uno nuevo acá abajo.",
  "link-invalido": "Ese link no es válido. Pedí uno nuevo acá abajo.",
  "otro-navegador":
    "Abriste el link en un navegador distinto al que usaste para pedirlo. Abrilo en el mismo navegador, o pedí uno nuevo desde acá.",
  "sesion-vencida": "Pasó demasiado tiempo desde que abriste el link. Pedí uno nuevo.",
  "sin-link":
    "Para elegir una contraseña nueva, primero pedí el link de recuperación con tu email.",
};

async function RecoverFormFromParams({ searchParams }: Pick<PageProps<"/recuperar">, "searchParams">) {
  const { error } = await searchParams;
  return <RecoverForm initialError={typeof error === "string" ? ERRORS[error] : undefined} />;
}

export default function RecuperarPage({ searchParams }: PageProps<"/recuperar">) {
  return (
    <AuthLayout
      title="Recuperá tu contraseña"
      subtitle="Te mandamos un link para elegir una nueva."
      footer={
        <>
          ¿Te acordaste?{" "}
          <Link href="/login" className="font-semibold text-ink underline underline-offset-2">
            Volvé a ingresar
          </Link>
        </>
      }
    >
      <Suspense fallback={<RecoverForm />}>
        <RecoverFormFromParams searchParams={searchParams} />
      </Suspense>
    </AuthLayout>
  );
}
