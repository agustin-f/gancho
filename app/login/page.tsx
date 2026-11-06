import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { AuthLayout } from "@/components/auth/AuthLayout";
import { LoginForm } from "@/components/auth/LoginForm";

export const metadata: Metadata = {
  title: "Ingresar · Gancho",
};

/** Mensajes que puede traer la URL al volver del link de confirmación */
const ERRORS: Record<string, string> = {
  link: "No pudimos validar el link de confirmación. Probá ingresar; si no funciona, registrate de nuevo.",
  sesion: "Tu sesión se cerró. Ingresá de nuevo para continuar.",
  "link-vencido":
    "El link de confirmación venció o ya se usó. Si ya confirmaste, ingresá; si no, registrate de nuevo para recibir uno nuevo.",
};
const NOTICES: Record<string, string> = {
  confirmado: "¡Listo! Tu email quedó confirmado. Ingresá con tu email y contraseña.",
};

/** Lee ?error=… o ?aviso=… (solo mostramos textos propios, nunca el de la URL) */
async function LoginFormFromParams({ searchParams }: Pick<PageProps<"/login">, "searchParams">) {
  const { error, aviso } = await searchParams;
  return (
    <LoginForm
      initialError={typeof error === "string" ? ERRORS[error] : undefined}
      notice={typeof aviso === "string" ? NOTICES[aviso] : undefined}
    />
  );
}

export default function LoginPage({ searchParams }: PageProps<"/login">) {
  return (
    <AuthLayout
      title="Ingresá a tu cuenta"
      subtitle="Seguí donde dejaste tus propuestas."
      footer={
        <>
          ¿No tenés cuenta?{" "}
          <Link href="/registro" className="font-semibold text-ink underline underline-offset-2">
            Creá una gratis
          </Link>
        </>
      }
    >
      {/* Los parámetros de la URL se leen en el request: mientras, se ve el
          formulario sin mensaje (es idéntico, así que no hay salto visual). */}
      <Suspense fallback={<LoginForm />}>
        <LoginFormFromParams searchParams={searchParams} />
      </Suspense>
    </AuthLayout>
  );
}
