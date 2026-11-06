"use client";

import { useActionState } from "react";
import { requestPasswordReset, type AuthFormState } from "@/app/auth/actions";
import { Button } from "@/components/Button";
import { TextField } from "@/components/TextField";
import { FormError } from "./FormError";

export function RecoverForm({ initialError }: { initialError?: string }) {
  const [state, action, pending] = useActionState<AuthFormState, FormData>(requestPasswordReset, {
    error: initialError,
  });

  // Siempre el mismo mensaje, exista o no la cuenta
  if (state.sentTo) {
    return (
      <div role="status" className="mt-6 rounded-lg border border-border bg-surface p-6">
        <p className="text-h3">Revisá tu email</p>
        <p className="mt-2 text-body text-text-muted">
          Si existe una cuenta con{" "}
          <strong className="font-semibold text-ink">{state.sentTo}</strong>, te mandamos un link
          para elegir una contraseña nueva.
        </p>
        <p className="mt-3 text-small text-text-muted">
          Abrilo en este mismo navegador. Si no lo ves en unos minutos, buscalo en spam.
        </p>
      </div>
    );
  }

  return (
    <form action={action} noValidate className="mt-5 flex flex-col gap-[21px]">
      <FormError message={state.error} />
      <TextField
        label="Email"
        name="email"
        type="email"
        autoComplete="email"
        inputMode="email"
        placeholder="nombre@email.com"
        required
        defaultValue={state.values?.email}
        error={state.fieldErrors?.email}
      />
      <Button type="submit" fullWidth disabled={pending}>
        {pending ? "Enviando…" : "Enviarme el link"}
      </Button>
    </form>
  );
}
