"use client";

import { useActionState } from "react";
import { signup, type AuthFormState } from "@/app/auth/actions";
import { Button } from "@/components/Button";
import { TextField } from "@/components/TextField";
import { FormError } from "./FormError";

export function SignupForm() {
  const [state, action, pending] = useActionState<AuthFormState, FormData>(signup, {});

  // Registro enviado: reemplazamos el formulario por el aviso de confirmación
  if (state.sentTo) {
    return (
      <div role="status" className="mt-6 rounded-lg border border-border bg-surface p-6">
        <p className="text-h3">Revisá tu email</p>
        <p className="mt-2 text-body text-text-muted">
          Te mandamos un link a <strong className="font-semibold text-ink">{state.sentTo}</strong>{" "}
          para confirmar tu cuenta. Si no lo ves en unos minutos, buscalo en spam.
        </p>
      </div>
    );
  }

  return (
    <form action={action} noValidate className="mt-5 flex flex-col gap-[21px]">
      <TextField
        label="Nombre"
        name="name"
        type="text"
        autoComplete="name"
        placeholder="Tu nombre"
        maxLength={80}
        required
        defaultValue={state.values?.name}
        error={state.fieldErrors?.name}
      />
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
      <TextField
        label="Contraseña"
        name="password"
        type="password"
        autoComplete="new-password"
        placeholder="••••••••"
        minLength={8}
        maxLength={72}
        required
        hint="Mínimo 8 caracteres."
        error={state.fieldErrors?.password}
      />

      <FormError message={state.error} />

      <Button type="submit" fullWidth disabled={pending} className="mt-1">
        {pending ? "Creando tu cuenta…" : "Crear cuenta"}
      </Button>
    </form>
  );
}
