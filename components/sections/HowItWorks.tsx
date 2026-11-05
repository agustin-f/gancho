const steps = [
  {
    title: "Pegá el proyecto",
    text: "Copiá la descripción desde Workana o Fiverr y pegala tal cual.",
  },
  {
    title: "Sumá tu contexto",
    text: "Gancho usa tu perfil, tu experiencia y el presupuesto para que la propuesta hable de vos.",
  },
  {
    title: "Copiá y enviá",
    text: "Revisá, ajustá lo que quieras y enviala en segundos.",
  },
];

export function HowItWorks() {
  return (
    <section
      id="como-funciona"
      aria-labelledby="como-funciona-title"
      className="container-page scroll-mt-6 py-12 lg:pt-[105px] lg:pb-24"
    >
      <p className="text-label uppercase text-text-accent">Cómo funciona</p>
      <h2 id="como-funciona-title" className="mt-3 max-w-[760px] text-h2 lg:text-h1">
        De la descripción del proyecto a la propuesta, en tres pasos.
      </h2>

      <ol className="mt-[27px] grid gap-4 lg:grid-cols-3 lg:items-start lg:mt-[46px] lg:gap-6">
        {steps.map((step, i) => (
          <li key={step.title} className="rounded-lg border border-border bg-surface p-6 lg:p-8">
            <span
              aria-hidden="true"
              className="block font-serif text-[44px] leading-none text-text-accent italic lg:text-[56px]"
            >
              {String(i + 1).padStart(2, "0")}
            </span>
            <h3 className="mt-[15px] text-h3">{step.title}</h3>
            <p className="mt-[13px] text-body text-text-muted lg:mt-[14px]">{step.text}</p>
          </li>
        ))}
      </ol>
    </section>
  );
}
