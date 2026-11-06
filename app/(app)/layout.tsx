import { Suspense } from "react";
import { AppShell } from "@/components/app/AppShell";
import { MobileMenu } from "@/components/app/MobileMenu";
import { getAccountSnapshot } from "@/lib/proposals";

async function MobileAccount() {
  const account = await getAccountSnapshot();
  if (!account) return null;
  return <MobileMenu name={account.name} email={account.email} />;
}

/**
 * Layout de la app logueada (/panel, /nueva, /historial, /propuestas/…).
 * La protección de estas rutas está en el proxy y en cada página/acción.
 */
export default function AppLayout({ children }: LayoutProps<"/">) {
  return (
    <AppShell
      mobileAccount={
        <Suspense fallback={<span className="size-9 rounded-pill bg-accent-soft" />}>
          <MobileAccount />
        </Suspense>
      }
    >
      {children}
    </AppShell>
  );
}
