import type { Metadata } from "next";
import type { ReactNode } from "react";
import { Badge } from "@/components/Badge";
import { Button } from "@/components/Button";
import { Logo } from "@/components/Logo";
import { ProposalBlock } from "@/components/ProposalBlock";

export const metadata: Metadata = {
  title: "Componentes · Gancho",
  robots: { index: false },
};

function Section({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="border-t border-border py-10">
      <h2 className="mb-6 text-h3">{title}</h2>
      {children}
    </section>
  );
}

function Swatch({ name, hex, className }: { name: string; hex: string; className: string }) {
  return (
    <div className="flex flex-col gap-2">
      <div className={`h-16 w-full rounded-md border border-border ${className}`} />
      <div>
        <p className="text-small font-medium">{name}</p>
        <p className="text-small text-text-muted">{hex}</p>
      </div>
    </div>
  );
}

export default function DevPage() {
  return (
    <main className="mx-auto max-w-[1200px] px-5 py-12 md:px-10">
      <p className="text-label uppercase text-text-accent">Solo para revisión</p>
      <h1 className="mt-2 mb-10 text-h1">Componentes base</h1>

      <Section title="Colores">
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-5">
          <Swatch name="paper" hex="#F6F1E7" className="bg-paper" />
          <Swatch name="surface" hex="#FFFFFF" className="bg-surface" />
          <Swatch name="ink" hex="#17150F" className="bg-ink" />
          <Swatch name="accent" hex="#FF5B2E" className="bg-accent" />
          <Swatch name="accent-soft" hex="#FFE4D9" className="bg-accent-soft" />
          <Swatch name="success-soft" hex="#DCEFE3" className="bg-success-soft" />
          <Swatch name="text-muted" hex="#6E6759" className="bg-text-muted" />
          <Swatch name="text-accent" hex="#C0370F" className="bg-text-accent" />
          <Swatch name="text-success" hex="#256B49" className="bg-text-success" />
          <Swatch name="border" hex="#E4DCCB" className="bg-border" />
        </div>
      </Section>

      <Section title="Tipografía">
        <div className="flex flex-col gap-6">
          <p className="font-display text-display">
            Display <span className="accent-word">72</span>
          </p>
          <p className="font-display text-h1">
            H1 Bricolage <span className="accent-word">48</span>
          </p>
          <p className="font-display text-h2">
            H2 Bricolage <span className="accent-word">32</span>
          </p>
          <p className="font-display text-h3">H3 Bricolage SemiBold 22</p>
          <p className="text-body-l">Body L — DM Sans 19/1.5</p>
          <p className="text-body">Body — DM Sans 16/1.5</p>
          <p className="text-small">Small — DM Sans 14/1.45</p>
          <p className="text-label uppercase">Label — DM Sans Medium 13/1.3</p>
        </div>
      </Section>

      <Section title="Logo">
        <div className="flex flex-wrap items-center gap-6">
          <div className="rounded-lg bg-paper p-6 ring-1 ring-border">
            <Logo />
          </div>
          <div className="on-dark rounded-lg bg-ink p-6">
            <Logo variant="inverse" />
          </div>
        </div>
      </Section>

      <Section title="Button">
        <p className="mb-4 text-small text-text-muted">
          Navegá con Tab para ver el foco. Los que tienen href son links a /login.
        </p>
        <div className="flex flex-wrap items-center gap-4">
          <Button href="/login">Probar gratis</Button>
          <Button href="/login" variant="secondary">
            Ver cómo funciona
          </Button>
          <Button href="/login" variant="ghost">
            Ingresar
          </Button>
          <Button variant="dark">Copiar texto</Button>
          <Button disabled>Deshabilitado</Button>
        </div>
        <div className="on-dark mt-6 flex flex-wrap items-center gap-4 rounded-lg bg-ink p-6">
          <Button href="/login" variant="light">
            Light sobre oscuro
          </Button>
          <Button href="/login">Pasar a Pro</Button>
        </div>
        <div className="mt-6 flex flex-wrap items-center gap-4 rounded-lg bg-accent p-6">
          <Button href="/login" variant="dark">
            Probar Gancho gratis
          </Button>
        </div>
        <div className="mt-6 max-w-[350px]">
          <Button href="/login" fullWidth>
            Generar mi primera propuesta
          </Button>
        </div>
      </Section>

      <Section title="Badge">
        <div className="flex flex-wrap items-center gap-4">
          <Badge variant="accent">Para freelancers de Workana y Fiverr</Badge>
          <Badge variant="neutral">Gratis</Badge>
          <Badge variant="success">Lista para enviar</Badge>
          <Badge variant="dark">Nuevo</Badge>
        </div>
      </Section>

      <Section title="ProposalBlock">
        <div className="max-w-[470px] rounded-lg bg-surface p-7 ring-1 ring-border">
          <div className="flex flex-col gap-[18px]">
            <ProposalBlock step={1} title="Gancho">
              Laura, tu app de reservas pierde socios justo en el paso de pago. Puedo
              rediseñar ese flujo para que reservar una clase tome menos de un minuto.
            </ProposalBlock>
            <ProposalBlock step={2} title="Comprensión">
              Entiendo que buscás reducir abandonos y que recepción reciba menos
              consultas. ¿Tenés datos de en qué pantalla se caen las reservas?
            </ProposalBlock>
          </div>
        </div>
      </Section>
    </main>
  );
}
