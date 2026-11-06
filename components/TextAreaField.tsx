import type { ComponentProps } from "react";

type TextAreaFieldProps = {
  label: string;
  name: string;
  error?: string;
  hint?: string;
} & Omit<ComponentProps<"textarea">, "name" | "id" | "className">;

/** Igual que TextField, para textos largos. */
export function TextAreaField({ label, name, error, hint, ...props }: TextAreaFieldProps) {
  const id = `field-${name}`;
  const hintId = hint ? `${id}-hint` : undefined;
  const errorId = error ? `${id}-error` : undefined;
  const describedBy = [hintId, errorId].filter(Boolean).join(" ") || undefined;

  return (
    <div className="flex flex-col gap-[7px]">
      <label htmlFor={id} className="text-label text-ink">
        {label}
      </label>
      <textarea
        id={id}
        name={name}
        aria-invalid={error ? true : undefined}
        aria-describedby={describedBy}
        className="min-h-[198px] w-full resize-y rounded-md border-[1.5px] border-border bg-surface px-4 py-[15px] text-body text-ink transition-colors placeholder:text-text-muted hover:border-[#d3c8b2] focus:border-ink aria-invalid:border-text-accent"
        {...props}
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
