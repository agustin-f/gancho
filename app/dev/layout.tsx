import { notFound } from "next/navigation";

/**
 * /dev es solo una herramienta de revisión de componentes.
 * En producción (npm run build / Vercel) responde 404; en `npm run dev` se ve normal.
 * NODE_ENV lo define Next solo, así que no hay que configurar nada.
 */
export default function DevLayout({ children }: LayoutProps<"/dev">) {
  if (process.env.NODE_ENV === "production") notFound();
  return children;
}
