"use client";

import { useActionState } from "react";
import { login, type AuthFormState } from "@/app/auth/actions";
import { Button } from "@/components/Button";
import { TextField } from "@/components/TextField";
import { FormError } from "./FormError";

type LoginFormProps = {
  initialError?: string;
  /** Aviso positivo (ej. email confirmado) */
  notice?: string;
};

export function LoginForm({ initialError, notice }: LoginFormProps) {
  const [state, action, pending] = useActionState<AuthFormState, FormData>(login, {
    error: initialError,
  });

  return (
    <form action={action} noValidate className="mt-5 flex flex-col gap-[21px]">
      {/* Se oculta apenas hay un resultado nuevo del formulario */}
      {notice && !state.values && (
        <p role="status" className="rounded-md bg-success-soft px-3.5 py-3 text-small text-text-success">
          {notice}
        </p>
      )}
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
        autoComplete="current-password"
        placeholder="••••••••"
        required
        error={state.fieldErrors?.password}
      />

      <FormError message={state.error} />

      <Button type="submit" fullWidth disabled={pending} className="mt-1">
        {pending ? "Ingresando…" : "Ingresar"}
      </Button>
    </form>
  );
}
