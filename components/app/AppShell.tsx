import Link from "next/link";
import type { ReactNode } from "react";
import { Logo } from "@/components/Logo";
import type { AccountSnapshot } from "@/lib/proposals";
import { Sidebar } from "./Sidebar";

type AppShellProps = {
  /** Menú de la cuenta en mobile (avatar) */
  mobileAccount: ReactNode;
  /** Solo para la vista previa de /dev: datos de ejemplo en vez de la sesión */
  account?: AccountSnapshot;
  currentPath?: string;
  children: ReactNode;
};

/** Marco de la app logueada: sidebar en desktop, barra superior en mobile. */
export function AppShell({ mobileAccount, account, currentPath, children }: AppShellProps) {
  return (
    <div className="min-h-dvh lg:grid lg:grid-cols-[260px_minmax(0,1fr)]">
      <Sidebar account={account} currentPath={currentPath} />

      <div className="min-w-0">
        <header className="flex items-center justify-between px-5 pt-4 lg:hidden">
          <Link href="/panel" aria-label="Gancho, panel" className="flex rounded-sm">
            <Logo />
          </Link>
          {mobileAccount}
        </header>

        <main id="contenido" className="mx-auto max-w-[1180px] px-5 pt-6 pb-16 lg:px-12 lg:pt-10">
          {children}
        </main>
      </div>
    </div>
  );
}
