"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

type NavItem = { href: string; label: string; match: string[] } | { label: string; soon: true };

export const NAV_ITEMS: NavItem[] = [
  { href: "/panel", label: "Panel", match: ["/panel"] },
  { href: "/nueva", label: "Nueva propuesta", match: ["/nueva"] },
  { href: "/historial", label: "Historial", match: ["/historial", "/propuestas"] },
  // Llega con Stripe (Etapa 4): se muestra, pero no es un link
  { label: "Plan y facturación", soon: true },
];

type NavListProps = {
  /** Ruta actual, para marcar el ítem activo ("" = ninguno) */
  pathname: string;
  onNavigate?: () => void;
};

/** La lista "dibujada". No lee la URL: se la pasan (así sirve de fallback y de vista previa). */
export function AppNavList({ pathname, onNavigate }: NavListProps) {
  return (
    <ul className="flex flex-col gap-1">
      {NAV_ITEMS.map((item) => {
        if ("soon" in item) {
          return (
            <li key={item.label}>
              <span className="flex h-11 items-center gap-2.5 px-4 text-body text-text-muted/70">
                <span aria-hidden className="size-1.5 rounded-pill bg-border" />
                {item.label}
                <span className="sr-only"> (próximamente)</span>
              </span>
            </li>
          );
        }

        const active = item.match.some((m) => pathname === m || pathname.startsWith(`${m}/`));
        return (
          <li key={item.href}>
            <Link
              href={item.href}
              onClick={onNavigate}
              aria-current={active ? "page" : undefined}
              className={`flex h-11 items-center gap-2.5 rounded-md px-4 text-body transition-colors ${
                active ? "bg-paper font-medium text-ink" : "text-text-muted hover:bg-paper/60 hover:text-ink"
              }`}
            >
              <span
                aria-hidden
                className={`size-1.5 rounded-pill ${active ? "bg-accent" : "bg-border"}`}
              />
              {item.label}
            </Link>
          </li>
        );
      })}
    </ul>
  );
}

/**
 * Navegación principal de la app (sidebar en desktop, menú en mobile).
 * Lee la URL actual: va dentro de <Suspense> (requisito de Cache Components).
 */
export function AppNav({ onNavigate }: { onNavigate?: () => void }) {
  const pathname = usePathname();
  return <AppNavList pathname={pathname} onNavigate={onNavigate} />;
}
