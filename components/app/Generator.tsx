"use client";

import { useActionState } from "react";
import { generate, type GenerateState } from "@/app/(app)/nueva/actions";
import { FormError } from "@/components/auth/FormError";
import { Badge } from "@/components/Badge";
import { Button } from "@/components/Button";
import { ProposalBlock } from "@/components/ProposalBlock";
import { TextAreaField } from "@/components/TextAreaField";
import { TextField } from "@/components/TextField";
import { CopyButton } from "./CopyButton";
import { UpgradeButton } from "./UpgradeButton";

const TONES = [
  { value: "profesional", label: "Profesional" },
  { value: "cercano", label: "Cercano" },
  { value: "directo", label: "Directo" },
] as const;

const BLOCKS = [
  { key: "hook", title: "Gancho" },
  { key: "understanding", title: "Comprensión" },
  { key: "solution", title: "Solución y valor" },
  { key: "closing", title: "Cierre" },
] as const;

type GeneratorProps = {
  /** null = plan Pro (ilimitado) */
  initialRemaining: number | null;
  limit: number | null;
  /** Solo para la vista previa de /dev: arranca mostrando este estado */
  previewState?: GenerateState;
};

export function Generator({ initialRemaining, limit, previewState }: GeneratorProps) {
  const [state, action, pending] = useActionState<GenerateState, FormData>(
    generate,
    previewState ?? { remaining: initialRemaining, limitReached: initialRemaining === 0 },
  );

  const remaining = state.remaining === undefined ? initialRemaining : state.remaining;
  const outOfProposals = remaining === 0;
  const values = state.values;

  return (
    <>
      {/* Encabezado */}
      <div className="flex flex-col gap-4 md:flex-row md:items-start md:justify-between">
        <div>
          <h1 className="text-h2">Nueva propuesta</h1>
          <p className="mt-2 hidden text-body text-text-muted md:block">
            Pegá la descripción del proyecto y completá los datos clave.
          </p>
        </div>
        <div className="md:mt-4">
          {remaining === null ? (
            <Badge variant="neutral">Plan Pro · ilimitadas</Badge>
          ) : (
            <Badge variant="neutral">
              {remaining === 1 ? "1 propuesta gratis restante" : `${remaining} propuestas gratis restantes`}
            </Badge>
          )}
        </div>
      </div>

      <div className="mt-5 grid items-start gap-5 md:mt-[29px] xl:grid-cols-[minmax(0,440fr)_minmax(0,620fr)] xl:gap-6">
        {/* Formulario */}
        <form
          id="generator-form"
          action={action}
          noValidate
          className="flex flex-col gap-5 rounded-lg border border-border bg-surface p-5 lg:p-7"
        >
          <TextAreaField
            label="Descripción del proyecto"
            name="description"
            placeholder="Pegá acá la descripción tal como aparece en Workana o Fiverr."
            required
            minLength={40}
            maxLength={5000}
            defaultValue={values?.description}
            error={state.fieldErrors?.description}
          />

          <div className="grid grid-cols-2 gap-3">
            <TextField
              label="Cliente"
              name="client"
              placeholder="Laura"
              maxLength={120}
              defaultValue={values?.client}
              error={state.fieldErrors?.client}
            />
            <TextField
              label="Presupuesto"
              name="budget"
              placeholder="USD 800"
              maxLength={60}
              defaultValue={values?.budget}
              error={state.fieldErrors?.budget}
            />
          </div>

          {/* Tono: radios reales (accesibles con teclado), con forma de pastilla */}
          <fieldset>
            <legend className="text-label text-ink">Tono</legend>
            <div className="mt-3 flex flex-wrap gap-2">
              {TONES.map((tone) => (
                <label
                  key={tone.value}
                  className="inline-flex cursor-pointer items-center rounded-pill px-3 py-1.5 text-label text-text-muted ring-1 ring-border transition-colors hover:text-ink has-checked:bg-ink has-checked:text-paper has-checked:ring-ink has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-ink"
                >
                  <input
                    type="radio"
                    name="tone"
                    value={tone.value}
                    defaultChecked={(values?.tone ?? "profesional") === tone.value}
                    className="sr-only"
                  />
                  {tone.label}
                </label>
              ))}
            </div>
          </fieldset>

          <FormError message={state.error} />

          <Button type="submit" fullWidth disabled={pending || outOfProposals} className="mt-1">
            {pending ? "Generando…" : "Generar propuesta"}
          </Button>

          <div className="-mt-1 text-center text-small text-text-muted">
            {limit === null ? (
              <p>Plan Pro: propuestas ilimitadas.</p>
            ) : outOfProposals ? (
              <p>Usaste tus {limit} propuestas gratis de este mes.</p>
            ) : (
              <p>
                Usa 1 de tus {limit} propuestas del mes.
              </p>
            )}
            <p className="mt-1 text-[12px] text-text-muted/80">
              Versión demo: las propuestas se generan con plantillas.
            </p>
          </div>
        </form>

        {/* Resultado */}
        <ResultPanel state={state} pending={pending} outOfProposals={outOfProposals} limit={limit} />
      </div>
    </>
  );
}

function ResultPanel({
  state,
  pending,
  outOfProposals,
  limit,
}: {
  state: GenerateState;
  pending: boolean;
  outOfProposals: boolean;
  limit: number | null;
}) {
  const card = "rounded-lg border border-border bg-surface p-5 lg:p-8";

  if (pending) {
    return (
      <div className={card} aria-busy="true">
        <p role="status" className="text-body font-semibold">
          Escribiendo tu propuesta…
        </p>
        <div aria-hidden className="mt-6 flex animate-pulse flex-col gap-6">
          {[0, 1, 2, 3].map((i) => (
            <div key={i} className="flex flex-col gap-2.5">
              <div className="h-7 w-28 rounded-pill bg-accent-soft" />
              <div className="h-3.5 w-full rounded-pill bg-paper" />
              <div className="h-3.5 w-4/5 rounded-pill bg-paper" />
            </div>
          ))}
        </div>
      </div>
    );
  }

  if (state.limitReached) {
    return (
      <div className={card} role="status">
        <Badge variant="accent">Límite del plan gratis</Badge>
        <h2 className="mt-4 text-h3">Usaste tus {limit} propuestas gratis de este mes</h2>
        <p className="mt-2 text-body text-text-muted">
          El mes que viene vuelven a estar disponibles. Si necesitás más ahora, con Pro escribís
          propuestas ilimitadas por USD 9 por mes.
        </p>
        <div className="mt-6 max-w-[240px]">
          <UpgradeButton fullWidth />
        </div>
      </div>
    );
  }

  const r = state.result;
  if (!r) {
    return (
      <div className={`${card} hidden border-dashed text-center md:block`}>
        <p className="text-body font-semibold">Tu propuesta va a aparecer acá</p>
        <p className="mt-1 text-body text-text-muted">
          Cuatro párrafos: gancho, comprensión, solución y cierre.
        </p>
      </div>
    );
  }

  const heading = r.client ? `Propuesta para ${r.client}` : "Tu propuesta";

  return (
    <article className={card} aria-labelledby="result-title">
      <div className="flex flex-col gap-4 border-border md:flex-row md:items-start md:justify-between md:border-b md:pb-6">
        <div className="flex min-w-0 items-start justify-between gap-3">
          <div className="min-w-0">
            <h2 id="result-title" className="font-sans text-body font-semibold md:font-display md:text-h3">
              {heading}
            </h2>
            <p className="mt-1 hidden text-small text-text-muted md:block">
              {[r.title, r.budget].filter(Boolean).join(" · ")}
            </p>
          </div>
          <Badge variant="success" className="md:hidden">
            Lista
          </Badge>
        </div>
        <div className="hidden shrink-0 gap-2 md:flex">
          <Button
            type="submit"
            form="generator-form"
            variant="secondary"
            disabled={outOfProposals}
          >
            Regenerar
          </Button>
          <CopyButton text={r.text} />
        </div>
      </div>

      <div className="mt-5 flex flex-col gap-5 md:mt-7 md:gap-7">
        {BLOCKS.map((block, i) => (
          // En mobile se ven los 2 primeros; la propuesta completa está en "Ver completa"
          <div key={block.key} className={i >= 2 ? "hidden md:block" : ""}>
            <ProposalBlock step={i + 1} title={block.title}>
              {r[block.key]}
            </ProposalBlock>
          </div>
        ))}
      </div>

      {/* Mobile */}
      <div className="mt-6 grid grid-cols-2 gap-3 md:hidden">
        <Button href={`/propuestas/${r.id}`} variant="secondary" fullWidth>
          Ver completa
        </Button>
        <CopyButton text={r.text} label="Copiar" fullWidth />
      </div>

      {/* Desktop */}
      <div className="mt-7 hidden items-center justify-between gap-3 border-t border-border pt-6 md:flex">
        <Badge variant="success">Sin enlaces ni datos de contacto</Badge>
        <p className="text-small text-text-muted">{r.words} palabras</p>
      </div>
    </article>
  );
}
