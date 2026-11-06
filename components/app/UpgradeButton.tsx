import { Button } from "@/components/Button";

/**
 * "Pasar a Pro". En esta etapa no hace nada: el pago llega en la Etapa 4 (Stripe).
 * Ya es un <button> (no un link) porque va a disparar una acción.
 */
export function UpgradeButton({ fullWidth = false }: { fullWidth?: boolean }) {
  return (
    <Button type="button" fullWidth={fullWidth}>
      Pasar a Pro
    </Button>
  );
}
