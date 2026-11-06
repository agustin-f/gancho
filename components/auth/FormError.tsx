/**
 * Error general del formulario. role="alert" hace que el lector de pantalla
 * lo anuncie apenas aparece. Sin mensaje no renderiza nada (ni ocupa espacio).
 */
export function FormError({ message }: { message?: string }) {
  if (!message) return null;
  return (
    <p role="alert" className="rounded-md bg-accent-soft px-3.5 py-3 text-small text-text-accent">
      {message}
    </p>
  );
}
