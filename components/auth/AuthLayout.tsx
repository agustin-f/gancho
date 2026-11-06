import Link from "next/link";
import type { ReactNode } from "react";
import { CheckIcon } from "@/components/CheckIcon";
import { Logo } from "@/components/Logo";
import { ProposalBlock } from "@/components/ProposalBlock";

const benefits = [
  "Propuestas específicas para cada proyecto",
  "Tu experiencia y tu tono en cada envío",
  "Sin datos de contacto ni enlaces externos",
];

type AuthLayoutProps = {
  title: string;
  subtitle: string;
  /** El formulario */
  children: ReactNode;
  /** Línea de abajo del formulario (ej. "¿No tenés cuenta? Creá una gratis") */
  footer: ReactNode;
};

/**
 * Layout compartido por /login y /registro.
 * Desktop: panel oscuro de marca a la izquierda + formulario centrado.
 * Mobile y tablet: solo el formulario, con el logo arriba.
 */
export function AuthLayout({ title, subtitle, children, footer }: AuthLayoutProps) {
  return (
    <div className="min-h-dvh lg:grid lg:grid-cols-[600px_minmax(0,1fr)]">
      {/* Panel de marca: decorativo/informativo, solo en desktop */}
      <aside className="on-dark hidden flex-col justify-between bg-ink p-14 text-paper lg:flex">
        <Link href="/" aria-label="Gancho, inicio" className="flex self-start rounded-sm">
          <Logo variant="inverse" />
        </Link>

        <div>
          <p className="font-display text-h1 text-paper">
            Menos tiempo escribiendo propuestas.{" "}
            <span className="accent-word">Más tiempo diseñando.</span>
          </p>

          <ul className="mt-8 flex flex-col gap-[14px]">
            {benefits.map((benefit) => (
              <li key={benefit} className="flex items-center gap-3 text-body">
                <CheckIcon tone="accent" />
                {benefit}
              </li>
            ))}
          </ul>

          <figure
            aria-label="Ejemplo de un párrafo generado por Gancho"
            className="mt-8 rounded-lg bg-ink-raised p-5"
          >
            <ProposalBlock step={1} title="Gancho">
              Laura, tu app de reservas pierde socios justo en el paso de pago. Puedo rediseñar
              ese flujo para que reservar una clase tome menos de un minuto.
            </ProposalBlock>
          </figure>
        </div>

        <p className="text-small text-paper/70">© 2026 Gancho</p>
      </aside>

      {/* Formulario */}
      <main
        id="contenido"
        className="flex min-h-dvh flex-col px-6 pt-6 pb-8 lg:items-center lg:justify-center lg:p-14"
      >
        <Link href="/" aria-label="Gancho, inicio" className="flex self-start rounded-sm lg:hidden">
          <Logo />
        </Link>

        <div className="mt-[41px] w-full md:mx-auto md:max-w-[400px] md:mt-24 lg:mt-0">
          <h1 className="text-h2">{title}</h1>
          <p className="mt-[7px] text-body text-text-muted">{subtitle}</p>

          {children}

          <p className="mt-5 text-center text-small text-text-muted">{footer}</p>
        </div>

        <p className="mt-auto pt-10 text-center text-small text-text-muted lg:hidden">
          Al continuar aceptás los Términos y la Política de privacidad.
        </p>
      </main>
    </div>
  );
}
