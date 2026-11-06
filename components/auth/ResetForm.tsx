"use client";

import { useActionState } from "react";
import { updatePassword, type AuthFormState } from "@/app/auth/actions";
import { Button } from "@/components/Button";
import { TextField } from "@/components/TextField";
import { FormError } from "./FormError";

export function ResetForm({ email }: { email: string }) {
  const [state, action, pending] = useActionState<AuthFormState, FormData>(updatePassword, {});

  return (
    <form action={action} noValidate className="mt-5 flex flex-col gap-[21px]">
      {/* Ayuda a los gestores de contraseñas a guardar la nueva en la cuenta correcta */}
      <input type="email" name="username" autoComplete="username" value={email} readOnly hidden />

      <TextField
        label="Contraseña nueva"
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
      <TextField
        label="Repetí la contraseña"
        name="confirm"
        type="password"
        autoComplete="new-password"
        placeholder="••••••••"
        maxLength={72}
        required
        error={state.fieldErrors?.confirm}
      />

      <FormError message={state.error} />

      <Button type="submit" fullWidth disabled={pending}>
        {pending ? "Guardando…" : "Guardar contraseña"}
      </Button>
    </form>
  );
}
