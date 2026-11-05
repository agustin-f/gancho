const parts = [
  { title: "Gancho", text: "Dos líneas que demuestran que leíste el proyecto." },
  {
    title: "Comprensión",
    text: "El problema del cliente en sus palabras, más una pregunta inteligente.",
  },
  {
    title: "Solución y valor",
    text: "Enfoque, experiencia relevante, entregables, plazos y presupuesto.",
  },
  { title: "Cierre", text: "Una invitación clara a seguir la conversación en la plataforma." },
];

export function Method() {
  return (
    <section
      id="metodo"
      aria-labelledby="metodo-title"
      className="on-dark bg-ink text-paper"
    >
      <div className="container-page grid gap-7 pt-[50px] pb-12 xl:grid-cols-[minmax(0,1fr)_680px] xl:gap-10 lg:py-[104px]">
        <div className="xl:pt-0.5">
          <p className="text-label uppercase text-accent">El método</p>
          <h2 id="metodo-title" className="mt-4 text-h2 lg:text-h1">
            Cuatro párrafos. <br className="hidden xl:inline" />
            Cada uno con <span className="accent-word">una</span>{" "}
            <br className="hidden xl:inline" />
            <span className="accent-word">sola tarea.</span>
          </h2>
          <p className="mt-4 max-w-[480px] text-body">
            Gancho sigue una estructura probada para propuestas en plataformas freelance:
            corta, específica y sin relleno.
          </p>
        </div>

        <ol className="grid gap-4 sm:grid-cols-2">
          {parts.map((part, i) => (
            <li key={part.title} className="rounded-lg bg-ink-raised p-5 lg:p-7">
              <span
                aria-hidden="true"
                className="block font-serif text-[36px] leading-none text-accent italic"
              >
                {String(i + 1).padStart(2, "0")}
              </span>
              <h3 className="mt-[11px] text-h3">{part.title}</h3>
              <p className="mt-[9px] text-small text-paper/80">{part.text}</p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
