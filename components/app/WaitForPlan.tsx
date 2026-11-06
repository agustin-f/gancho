"use client";

import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";

const INTERVAL_MS = 2000;
const MAX_TRIES = 15; // ~30 segundos

/**
 * Después de pagar, el webhook de Stripe puede tardar unos segundos. Este
 * componente vuelve a pedir los datos de la página cada 2 s, como máximo 15
 * veces (tiene tope a propósito: nunca queda refrescando para siempre).
 * No cambia nada: solo vuelve a leer el plan que escribió el webhook.
 */
export function WaitForPlan() {
  const router = useRouter();
  const [tries, setTries] = useState(0);

  useEffect(() => {
    if (tries >= MAX_TRIES) return;
    const timer = setTimeout(() => {
      router.refresh();
      setTries((t) => t + 1);
    }, INTERVAL_MS);
    return () => clearTimeout(timer);
  }, [tries, router]);

  if (tries >= MAX_TRIES) {
    return (
      <p className="mt-2 text-small text-text-muted">
        Está tardando más de lo normal. Recargá la página en un rato; si pagaste, tu plan se va a
        actualizar solo.
      </p>
    );
  }
  return null;
}
