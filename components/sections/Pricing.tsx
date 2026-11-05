import { Badge } from "@/components/Badge";
import { Button } from "@/components/Button";

function Check({ tone }: { tone: "success" | "accent" }) {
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

type Plan = {
  name: string;
  badge: { label: string; variant: "neutral" | "accent" };
  price: string;
  features: string[];
  cta: { label: string; variant: "secondary" | "primary" };
  dark: boolean;
};

const plans: Plan[] = [
  {
    name: "Gratis",
    badge: { label: "Gratis", variant: "neutral" },
    price: "USD 0",
    features: ["5 propuestas por mes", "Modelo de 4 párrafos", "Copiar con un clic"],
    cta: { label: "Empezar gratis", variant: "secondary" },
    dark: false,
  },
  {
    name: "Pro",
    badge: { label: "Recomendado", variant: "accent" },
    price: "USD 9",
    features: [
      "Propuestas ilimitadas",
      "Historial y edición",
      "Tu perfil y tono guardados",
      "Varios tonos de escritura",
    ],
    cta: { label: "Pasar a Pro", variant: "primary" },
    dark: true,
  },
];

export function Pricing() {
  return (
    <section
      id="precios"
      aria-labelledby="precios-title"
      className="container-page pt-[49px] pb-12 lg:pt-[105px] lg:pb-[104px]"
    >
      <div className="mx-auto max-w-[720px] text-center">
        <p className="text-label uppercase text-text-accent">Precios</p>
        <h2 id="precios-title" className="mt-3 text-h2 lg:text-h1">
          Empezá gratis. Pasá a Pro cuando lo necesites.
        </h2>
      </div>

      <div className="mx-auto mt-[27px] grid max-w-[904px] gap-6 md:grid-cols-2 md:items-start lg:mt-[46px]">
        {plans.map((plan) => (
          <article
            key={plan.name}
            aria-labelledby={`plan-${plan.name}`}
            className={`rounded-lg p-6 lg:p-9 ${
              plan.dark
                ? "on-dark bg-ink text-paper"
                : "border border-border bg-surface pt-[25px] pb-[25px] lg:pt-9 lg:pb-[38px]"
            }`}
          >
            <div className="flex items-center justify-between gap-3">
              <h3 id={`plan-${plan.name}`} className="text-h3">
                {plan.name}
              </h3>
              <Badge variant={plan.badge.variant}>{plan.badge.label}</Badge>
            </div>

            <p className="mt-[26px] flex items-baseline gap-2">
              <span className="font-display text-[44px] leading-[1.05] font-bold tracking-[-1.5px]">
                {plan.price}
              </span>
              <span className={`text-body ${plan.dark ? "text-paper/70" : "text-text-muted"}`}>
                / mes
              </span>
            </p>

            <ul className="mt-[26px] flex flex-col gap-3">
              {plan.features.map((feature) => (
                <li key={feature} className="flex items-center gap-3 text-body">
                  <Check tone={plan.dark ? "accent" : "success"} />
                  {feature}
                </li>
              ))}
            </ul>

            <Button
              href="/login"
              variant={plan.cta.variant}
              fullWidth
              // El secundario lleva contorno por fuera: le dejamos ese aire extra arriba
              className={plan.cta.variant === "secondary" ? "mt-[26px] lg:mt-[27px]" : "mt-6"}
            >
              {plan.cta.label}
            </Button>
          </article>
        ))}
      </div>
    </section>
  );
}
