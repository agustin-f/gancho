import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { Suspense } from "react";
import { logout } from "@/app/auth/actions";
import { FormNotice } from "@/components/auth/FormNotice";
import { Button } from "@/components/Button";
import { Logo } from "@/components/Logo";
import { getCurrentUser } from "@/lib/auth";

export const metadata: Metadata = {
  title: "Panel · Gancho",
  robots: { index: false },
};

/**
 * Lee la sesión, así que va dentro de <Suspense> (requisito de Cache Components).
 * Segunda barrera de seguridad: aunque el proxy fallara, sin usuario no se
 * muestra nada y se redirige a /login.
 */
async function Greeting() {
  const user = await getCurrentUser();
  if (!user) redirect("/login");

  const firstName = user.name.split(" ")[0];

  return (
    <>
      <h1 className="text-h2 lg:text-h1">
        {firstName ? (
          <>
            Hola, <span className="accent-word">{firstName}</span>
          </>
        ) : (
          "Hola"
        )}
      </h1>
      <p className="mt-3 text-body text-text-muted">
        Ingresaste como {user.email}. Muy pronto vas a poder generar tus propuestas desde acá.
      </p>
    </>
  );
}

const NOTICES: Record<string, string> = {
  contrasena: "Contraseña actualizada. Cerramos tu sesión en los demás dispositivos.",
};

/** Aviso que llega por la URL (ej. ?aviso=contrasena). Solo textos propios. */
async function Notice({ searchParams }: Pick<PageProps<"/panel">, "searchParams">) {
  const { aviso } = await searchParams;
  const message = typeof aviso === "string" ? NOTICES[aviso] : undefined;
  if (!message) return null;
  return (
    <div className="mb-8 max-w-[560px]">
      <FormNotice message={message} />
    </div>
  );
}

export default function PanelPage({ searchParams }: PageProps<"/panel">) {
  return (
    <div className="min-h-dvh">
      <header>
        <nav
          aria-label="Panel"
          className="container-page flex items-center justify-between py-[17px] lg:py-6"
        >
          <Link href="/" aria-label="Gancho, inicio" className="flex rounded-sm">
            <Logo />
          </Link>
          {/* Cerrar sesión es una acción (cambia estado), por eso es un form con botón y no un link */}
          <form action={logout}>
            <Button type="submit" variant="secondary">
              Cerrar sesión
            </Button>
          </form>
        </nav>
      </header>

      <main id="contenido" className="container-page pt-12 pb-24 lg:pt-20">
        <Suspense fallback={null}>
          <Notice searchParams={searchParams} />
        </Suspense>
        <Suspense
          fallback={<p className="text-body text-text-muted">Cargando tu panel…</p>}
        >
          <Greeting />
        </Suspense>
      </main>
    </div>
  );
}
