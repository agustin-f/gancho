type ProgressBarProps = {
  value: number;
  max: number;
  /** Texto para lectores de pantalla, ej. "3 de 5 propuestas usadas" */
  label: string;
  className?: string;
};

/** Barra de uso del plan. Se anuncia como progressbar con su valor. */
export function ProgressBar({ value, max, label, className = "" }: ProgressBarProps) {
  const percent = max > 0 ? Math.min(100, Math.round((value / max) * 100)) : 0;
  return (
    <div
      role="progressbar"
      aria-valuenow={value}
      aria-valuemin={0}
      aria-valuemax={max}
      aria-label={label}
      className={`h-1.5 w-full overflow-hidden rounded-pill bg-border ${className}`}
    >
      <div className="h-full rounded-pill bg-accent" style={{ width: `${percent}%` }} />
    </div>
  );
}
