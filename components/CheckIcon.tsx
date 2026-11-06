/** Check dentro de un círculo. success: sobre fondos claros · accent: sobre fondos oscuros. */
export function CheckIcon({ tone }: { tone: "success" | "accent" }) {
  return (
    <span
      aria-hidden="true"
      className={`grid size-5 shrink-0 place-items-center rounded-pill ${
        tone === "success" ? "bg-success-soft text-text-success" : "bg-accent/25 text-accent"
      }`}
    >
      <svg width="10" height="8" viewBox="0 0 10 8" fill="none">
        <path
          d="M1 4.2 3.6 6.6 9 1.2"
          stroke="currentColor"
          strokeWidth="1.8"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
    </span>
  );
}
