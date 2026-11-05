import type { Metadata } from "next";
import Link from "next/link";
import { Logo } from "@/components/Logo";

export const metadata: Metadata = {
  title: "Ingresar · Gancho",
};

export default function LoginPage() {
  return (
    <main className="flex min-h-dvh flex-col items-center justify-center gap-8 px-5 text-center">
      <Link href="/" aria-label="Gancho, volver al inicio" className="rounded-sm">
        <Logo />
      </Link>
      <h1 className="text-h1">Próximamente</h1>
      <Link
        href="/"
        className="rounded-sm text-body text-text-muted underline underline-offset-4 hover:text-ink"
      >
        Volver al inicio
      </Link>
    </main>
  );
}
