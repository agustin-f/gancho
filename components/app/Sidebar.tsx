import Link from "next/link";
import { Suspense } from "react";
import { Logo } from "@/components/Logo";
import { getAccountSnapshot, type AccountSnapshot } from "@/lib/proposals";
import { PlanCard, UserBlock } from "./AccountPanel";
import { AppNav, AppNavList } from "./AppNav";

async function SidebarAccount() {
  const account = await getAccountSnapshot();
  if (!account) return null;
  return <SidebarAccountView account={account} />;
}

function SidebarAccountView({ account }: { account: AccountSnapshot }) {
  return (
    <>
      <PlanCard account={account} />
      <div className="mt-[37px]">
        <UserBlock account={account} />
      </div>
    </>
  );
}

/**
 * Barra lateral de la app (solo desktop).
 * Sin `account`, carga los datos de la sesión; con `account` (vista previa en /dev) los usa directo.
 */
export function Sidebar({ account, currentPath }: { account?: AccountSnapshot; currentPath?: string }) {
  return (
    <aside className="sticky top-0 hidden h-dvh flex-col border-r border-border bg-surface px-6 pt-7 pb-7 lg:flex">
      <Link href="/panel" aria-label="Gancho, panel" className="flex self-start rounded-sm">
        <Logo />
      </Link>

      <nav aria-label="App" className="mt-8">
        {currentPath !== undefined ? (
          <AppNavList pathname={currentPath} />
        ) : (
          // Mientras se resuelve la URL se ve la lista sin ítem activo (sin salto visual)
          <Suspense fallback={<AppNavList pathname="" />}>
            <AppNav />
          </Suspense>
        )}
      </nav>

      <div className="mt-auto">
        {/* El plan y el usuario dependen de la sesión: se cargan aparte */}
        {account ? (
          <SidebarAccountView account={account} />
        ) : (
          <Suspense fallback={<div className="h-[185px] rounded-lg bg-paper" />}>
            <SidebarAccount />
          </Suspense>
        )}
      </div>
    </aside>
  );
}
