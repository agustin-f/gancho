"use client";

import Link from "next/link";
import { useActionState } from "react";
import { login, type AuthFormState } from "@/app/auth/actions";
import { Button } from "@/components/Button";
import { TextField } from "@/components/TextField";
import { FormError } from "./FormError";
import { FormNotice } from "./FormNotice";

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
      {!state.values && <FormNotice message={notice} />}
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

      <Link
        href="/recuperar"
        className="self-end rounded-sm text-small text-text-accent underline-offset-2 hover:underline"
      >
        ¿Olvidaste tu contraseña?
      </Link>

      <FormError message={state.error} />

      <Button type="submit" fullWidth disabled={pending}>
        {pending ? "Ingresando…" : "Ingresar"}
      </Button>
    </form>
  );
}
