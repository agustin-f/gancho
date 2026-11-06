import type { ComponentProps } from "react";

type TextFieldProps = {
  label: string;
  name: string;
  /** Mensaje de error del campo. Si existe, el input se marca como inválido. */
  error?: string;
  /** Ayuda debajo del campo (ej. "Mínimo 8 caracteres") */
  hint?: string;
} & Omit<ComponentProps<"input">, "name" | "id" | "className">;

/**
 * Label + input + error, conectados para lectores de pantalla:
 * el label apunta al input (htmlFor) y el input anuncia su ayuda y su error
 * (aria-describedby / aria-invalid).
 */
export function TextField({ label, name, error, hint, ...inputProps }: TextFieldProps) {
  const id = `field-${name}`;
  const hintId = hint ? `${id}-hint` : undefined;
  const errorId = error ? `${id}-error` : undefined;
  const describedBy = [hintId, errorId].filter(Boolean).join(" ") || undefined;

  return (
    <div className="flex flex-col gap-[7px]">
      <label htmlFor={id} className="text-label text-ink">
        {label}
      </label>
      <input
        id={id}
        name={name}
        aria-invalid={error ? true : undefined}
        aria-describedby={describedBy}
        className="h-[55px] w-full rounded-md border-[1.5px] border-border bg-surface px-4 text-body text-ink transition-colors placeholder:text-text-muted hover:border-[#d3c8b2] focus:border-ink aria-invalid:border-text-accent"
        {...inputProps}
      />
      {hint && !error && (
        <p id={hintId} className="text-small text-text-muted">
          {hint}
        </p>
      )}
      {error && (
        <p id={errorId} className="text-small text-text-accent">
          {error}
        </p>
      )}
    </div>
  );
}
