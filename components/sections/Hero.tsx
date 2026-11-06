import { Badge } from "@/components/Badge";
import { Button } from "@/components/Button";
import { ProposalBlock } from "@/components/ProposalBlock";

const blocks = [
  {
    title: "Gancho",
    text: "Laura, tu app de reservas pierde socios justo en el paso de pago. Puedo rediseñar ese flujo para que reservar una clase tome menos de un minuto.",
  },
  {
    title: "Comprensión",
    text: "Entiendo que buscás reducir abandonos y que recepción reciba menos consultas. ¿Tenés datos de en qué pantalla se caen las reservas?",
  },
  {
    title: "Solución y valor",
    text: "Audito el flujo actual, prototipo en Figma y lo valido con 5 socios. Entrego diseño final y guía de componentes en 3 semanas.",
  },
  {
    title: "Cierre",
    text: "Si te parece, seguimos conversando por acá y ajustamos el alcance.",
  },
];

/** Ejemplo de propuesta generada. Es ilustrativo: en mobile se muestran solo 2 bloques. */
function ProposalPreview() {
  return (
    <figure
      aria-label="Ejemplo de propuesta generada por Gancho"
      className="rounded-lg border border-border bg-surface p-5 lg:max-w-[640px] xl:max-w-none shadow-[0_24px_48px_rgba(23,21,15,0.09)] lg:p-7"
    >
      <div className="flex items-center justify-between gap-3">
        <p className="text-body font-semibold">Propuesta generada</p>
        <Badge variant="success">Lista para enviar</Badge>
      </div>

      <div className="mt-[18px] rounded-md bg-paper px-3.5 py-3">
        <p className="text-label uppercase text-text-muted">Proyecto</p>
        <p className="mt-1 text-small text-ink">
          Rediseño de app de reservas para una cadena de gimnasios · USD 800
        </p>
      </div>

      <div className="mt-[18px] flex flex-col gap-[18px]">
        {blocks.map((block, i) => (
          // En mobile el diseño muestra solo los 2 primeros bloques
          <div key={block.title} className={i >= 2 ? "hidden md:block" : ""}>
            <ProposalBlock step={i + 1} title={block.title}>
              {block.text}
            </ProposalBlock>
          </div>
        ))}
      </div>

      <div className="mt-[18px] flex items-center justify-between gap-3">
        <p className="text-small text-text-muted">142 palabras · 28 segundos</p>
        {/* Decorativo en esta etapa: no copia nada todavía */}
        <div className="hidden md:block">
          <Button variant="dark" tabIndex={-1} aria-hidden>
            Copiar texto
          </Button>
        </div>
      </div>
    </figure>
  );
}

export function Hero() {
  return (
    <section
      aria-labelledby="hero-title"
      className="container-page grid gap-10 pt-[25px] pb-[57px] xl:grid-cols-[minmax(0,1fr)_528px] xl:items-center xl:gap-16 lg:pt-16 lg:pb-24"
    >
      <div className="flex flex-col items-start">
        <Badge variant="accent">Para freelancers de Workana y Fiverr</Badge>

        <h1 id="hero-title" className="mt-5 text-h1 lg:mt-7 lg:text-display">
          Propuestas que <span className="accent-word">enganchan</span> desde la
          primera línea.
        </h1>

        <p className="mt-5 max-w-[580px] text-body text-text-muted lg:mt-[30px] lg:text-body-l">
          Pegá la descripción del proyecto y Gancho escribe una propuesta clara, específica
          y lista para enviar, con tu experiencia y tu tono.
        </p>

        <div className="mt-5 flex w-full flex-col gap-3 sm:w-auto sm:flex-row lg:mt-[30px]">
          <Button href="/registro">Generar mi primera propuesta</Button>
          <Button href="#como-funciona" variant="secondary">
            Ver cómo funciona
          </Button>
        </div>

        <p className="mt-[22px] text-small text-text-muted lg:mt-[30px]">
          5 propuestas gratis por mes · Sin tarjeta de crédito
        </p>
      </div>

      <ProposalPreview />
    </section>
  );
}
