/**
 * Aviso positivo (ej. "Contraseña actualizada"). role="status" lo anuncia
 * sin interrumpir, a diferencia de los errores.
 */
export function FormNotice({ message }: { message?: string }) {
  if (!message) return null;
  return (
    <p role="status" className="rounded-md bg-success-soft px-3.5 py-3 text-small text-text-success">
      {message}
    </p>
  );
}
