"use client";

import { useEffect, useState } from "react";
import { Button, type ButtonVariant } from "@/components/Button";

type CopyButtonProps = {
  text: string;
  label?: string;
  variant?: ButtonVariant;
  fullWidth?: boolean;
};

/** Copia el texto al portapapeles y confirma ("¡Copiado!") por 2 segundos. */
export function CopyButton({ text, label = "Copiar texto", variant = "dark", fullWidth }: CopyButtonProps) {
  const [status, setStatus] = useState<"idle" | "copied" | "error">("idle");

  useEffect(() => {
    if (status === "idle") return;
    const timer = setTimeout(() => setStatus("idle"), 2000);
    return () => clearTimeout(timer);
  }, [status]);

  async function copy() {
    try {
      await navigator.clipboard.writeText(text);
      setStatus("copied");
    } catch {
      setStatus("error");
    }
  }

  return (
    <>
      <Button type="button" variant={variant} fullWidth={fullWidth} onClick={copy}>
        {status === "copied" ? "¡Copiado!" : label}
      </Button>
      {/* Anuncia el resultado a lectores de pantalla */}
      <span role="status" className="sr-only">
        {status === "copied" && "Propuesta copiada al portapapeles"}
        {status === "error" && "No se pudo copiar. Seleccioná el texto y copialo a mano."}
      </span>
    </>
  );
}
