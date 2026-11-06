"use client";

import { useEffect, useId, useRef, useState } from "react";
import { logout } from "@/app/auth/actions";
import { AppNav } from "./AppNav";

/**
 * Menú de mobile: el avatar abre un panel con la navegación y "Cerrar sesión".
 * Accesible: botón con aria-expanded/aria-controls, cierra con Escape,
 * al hacer clic afuera y al navegar.
 */
export function MobileMenu({ name, email }: { name: string; email: string }) {
  const [open, setOpen] = useState(false);
  const panelId = useId();
  const rootRef = useRef<HTMLDivElement>(null);
  const buttonRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setOpen(false);
        buttonRef.current?.focus();
      }
    };
    const onClick = (e: MouseEvent) => {
      if (!rootRef.current?.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener("keydown", onKey);
    document.addEventListener("mousedown", onClick);
    return () => {
      document.removeEventListener("keydown", onKey);
      document.removeEventListener("mousedown", onClick);
    };
  }, [open]);

  const initial = (name || email).trim().charAt(0).toUpperCase();

  return (
    <div ref={rootRef} className="relative">
      <button
        ref={buttonRef}
        type="button"
        aria-expanded={open}
        aria-controls={panelId}
        aria-label="Abrir menú de la cuenta"
        onClick={() => setOpen((v) => !v)}
        className="grid size-9 place-items-center rounded-pill bg-accent-soft font-display text-[15px] font-bold text-text-accent"
      >
        {initial}
      </button>

      {open && (
        <div
          id={panelId}
          className="absolute top-12 right-0 z-20 w-[min(300px,calc(100vw-40px))] rounded-lg border border-border bg-surface p-3 shadow-[0_24px_48px_rgba(23,21,15,0.12)]"
        >
          <div className="px-4 pt-2 pb-3">
            <p className="truncate text-body font-semibold">{name || "Tu cuenta"}</p>
            <p className="truncate text-small text-text-muted">{email}</p>
          </div>
          <nav aria-label="App">
            <AppNav onNavigate={() => setOpen(false)} />
          </nav>
          <form action={logout} className="mt-2 border-t border-border pt-2">
            <button
              type="submit"
              className="flex h-11 w-full items-center rounded-md px-4 text-body text-text-muted hover:bg-paper hover:text-ink"
            >
              Cerrar sesión
            </button>
          </form>
        </div>
      )}
    </div>
  );
}
