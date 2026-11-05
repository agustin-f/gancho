type LogoProps = {
  /** default: cuadrado oscuro sobre fondo claro · inverse: cuadrado naranja sobre fondo oscuro */
  variant?: "default" | "inverse";
  className?: string;
};

/**
 * Isotipo + logotipo de Gancho.
 * El ícono es decorativo (aria-hidden); el nombre accesible lo da el texto "gancho".
 */
export function Logo({ variant = "default", className = "" }: LogoProps) {
  const inverse = variant === "inverse";

  return (
    <span className={`inline-flex items-center gap-[11px] ${className}`}>
      <svg
        width="36"
        height="36"
        viewBox="0 0 36 36"
        aria-hidden="true"
        className="shrink-0"
      >
        <rect
          width="36"
          height="36"
          rx="9"
          className={inverse ? "fill-accent" : "fill-ink"}
        />
        {/* La "J" con forma de anzuelo: ojo arriba, vástago y curva con punta */}
        <g className={inverse ? "fill-ink stroke-ink" : "fill-accent stroke-accent"}>
          <circle cx="19.5" cy="11" r="2.7" stroke="none" />
          <path
            d="M19.5 12.5V20a5 5 0 0 1-10 0v-1.5"
            fill="none"
            strokeWidth="3.6"
            strokeLinecap="round"
          />
        </g>
      </svg>
      <span
        className={`font-display text-[24px] leading-none font-semibold tracking-[-0.25px] ${
          inverse ? "text-paper" : "text-ink"
        }`}
      >
        gancho
      </span>
    </span>
  );
}
