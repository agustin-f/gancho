"use client";

import { useFormStatus } from "react-dom";
import { openBillingPortal, startCheckout } from "@/app/(app)/plan/actions";
import { Button } from "@/components/Button";

function Submit({ fullWidth, label }: { fullWidth: boolean; label: string }) {
  const { pending } = useFormStatus();
  return (
    <Button type="submit" fullWidth={fullWidth} disabled={pending}>
      {pending ? "Abriendo Stripe…" : label}
    </Button>
  );
}

/**
 * "Pasar a Pro": envía el formulario a una acción de servidor que crea la sesión
 * de Stripe Checkout. El navegador nunca decide el precio ni cambia el plan.
 */
export function UpgradeButton({ fullWidth = false, label = "Pasar a Pro" }: { fullWidth?: boolean; label?: string }) {
  return (
    <form action={startCheckout} className={fullWidth ? "w-full" : undefined}>
      <Submit fullWidth={fullWidth} label={label} />
    </form>
  );
}

/** "Gestionar suscripción": abre el Customer Portal de Stripe */
export function ManageBillingButton({ variant = "secondary" }: { variant?: "secondary" | "primary" }) {
  return (
    <form action={openBillingPortal}>
      <ManageSubmit variant={variant} />
    </form>
  );
}

function ManageSubmit({ variant }: { variant: "secondary" | "primary" }) {
  const { pending } = useFormStatus();
  return (
    <Button type="submit" variant={variant} disabled={pending}>
      {pending ? "Abriendo Stripe…" : "Gestionar suscripción"}
    </Button>
  );
}
