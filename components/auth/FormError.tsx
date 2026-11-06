/**
 * Error general del formulario. role="alert" hace que el lector de pantalla
 * lo anuncie apenas aparece. El contenedor existe siempre (vacío si no hay
 * error) para que el anuncio funcione de forma confiable.
 */
export function FormError({ message }: { message?: string }) {
  return (
    <div role="alert" aria-live="assertive">
      {message && (
        <p className="rounded-md bg-accent-soft px-3.5 py-3 text-small text-text-accent">
          {message}
        </p>
      )}
    </div>
  );
}
