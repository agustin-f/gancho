import { UpgradeButton } from "./UpgradeButton";

/** Banner oscuro de "Pasá a Pro" (solo plan gratis) */
export function UpgradeBanner() {
  return (
    <section
      aria-labelledby="upgrade-title"
      className="on-dark flex flex-col gap-5 rounded-lg bg-ink p-6 text-paper md:flex-row md:items-center md:justify-between md:px-8 md:py-[33px]"
    >
      <div>
        <h2 id="upgrade-title" className="text-h3">
          Pasá a Pro y escribí sin límites
        </h2>
        <p className="mt-2 text-body text-paper/85">
          Propuestas ilimitadas, historial completo y tu tono guardado. USD 9 por mes.
        </p>
      </div>
      <div className="md:shrink-0">
        <UpgradeButton fullWidth />
      </div>
    </section>
  );
}
