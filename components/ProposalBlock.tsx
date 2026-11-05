import type { ReactNode } from "react";
import { Badge } from "./Badge";

type ProposalBlockProps = {
  /** Número del párrafo dentro de la propuesta (1 a 4) */
  step: number;
  /** Nombre del párrafo: Gancho, Comprensión, Solución y valor, Cierre */
  title: string;
  children: ReactNode;
  className?: string;
};

/** Un párrafo de la propuesta generada: badge con su función + el texto. */
export function ProposalBlock({ step, title, children, className = "" }: ProposalBlockProps) {
  return (
    <div className={`flex flex-col items-start gap-1.5 ${className}`}>
      <Badge variant="accent">
        {step} · {title}
      </Badge>
      <p className="text-body text-ink">{children}</p>
    </div>
  );
}
