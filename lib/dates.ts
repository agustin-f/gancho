/**
 * Fechas en hora de Argentina (misma zona que usa la base para "el mes").
 * Se calculan en el servidor, en cada request.
 */
export const APP_TIME_ZONE = "America/Argentina/Buenos_Aires";

const dayKey = (date: Date) =>
  new Intl.DateTimeFormat("en-CA", { timeZone: APP_TIME_ZONE }).format(date); // 2026-11-06

const shortDate = new Intl.DateTimeFormat("es-AR", {
  timeZone: APP_TIME_ZONE,
  day: "numeric",
  month: "short",
});

const longDate = new Intl.DateTimeFormat("es-AR", {
  timeZone: APP_TIME_ZONE,
  day: "numeric",
  month: "long",
  year: "numeric",
  hour: "2-digit",
  minute: "2-digit",
});

/** "Hoy", "Ayer" o "3 nov" (para la tabla) */
export function formatDay(iso: string, now = new Date()) {
  const date = new Date(iso);
  const today = dayKey(now);
  const yesterday = dayKey(new Date(now.getTime() - 24 * 60 * 60 * 1000));
  const key = dayKey(date);
  if (key === today) return "Hoy";
  if (key === yesterday) return "Ayer";
  return shortDate.format(date).replace(".", "");
}

/** "Hace 5 min", "Hace 2 h", "Ayer", "3 nov" (para "Última propuesta") */
export function formatRelative(iso: string, now = new Date()) {
  const minutes = Math.floor((now.getTime() - new Date(iso).getTime()) / 60000);
  if (minutes < 1) return "Recién";
  if (minutes < 60) return `Hace ${minutes} min`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `Hace ${hours} h`;
  return formatDay(iso, now);
}

/** "6 de noviembre de 2026, 14:30" (para el detalle) */
export function formatLong(iso: string) {
  return longDate.format(new Date(iso));
}

const dateOnly = new Intl.DateTimeFormat("es-AR", {
  timeZone: APP_TIME_ZONE,
  day: "numeric",
  month: "long",
  year: "numeric",
});

/** "6 de diciembre de 2026" (para fechas de cobro) */
export function formatDate(iso: string) {
  return dateOnly.format(new Date(iso));
}
