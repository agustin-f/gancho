import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { Suspense } from "react";
import { AuthLayout } from "@/components/auth/AuthLayout";
import { ResetForm } from "@/components/auth/ResetForm";
import { getRecoverySession } from "@/lib/auth";

export const metadata: Metadata = {
  title: "Elegí una contraseña nueva · Gancho",
  robots: { index: false },
};

/**
 * Solo se muestra con una sesión que viene de un link de recuperación.
 * Sin sesión, el proxy ya redirige; con una sesión normal (login con
 * contraseña), este control también manda a /recuperar.
 */
async function GuardedResetForm() {
  const recovery = await getRecoverySession();
  if (!recovery) redirect("/recuperar?error=sin-link");

  return (
    <>
      <p className="mt-2 text-small text-text-muted">
        Para la cuenta <strong className="font-semibold text-ink">{recovery.email}</strong>
      </p>
      <ResetForm email={recovery.email} />
    </>
  );
}

export default function RestablecerPage() {
  return (
    <AuthLayout
      title="Elegí una contraseña nueva"
      subtitle="Después vas a ingresar directo a tu panel."
      footer={
        <>
          ¿No pediste este cambio?{" "}
          <Link href="/" className="font-semibold text-ink underline underline-offset-2">
            Volvé al inicio
          </Link>
        </>
      }
    >
      <Suspense fallback={<p className="mt-5 text-body text-text-muted">Verificando el link…</p>}>
        <GuardedResetForm />
      </Suspense>
    </AuthLayout>
  );
}
