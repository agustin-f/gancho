import type { ReactNode } from "react";

export type BadgeVariant = "accent" | "neutral" | "success" | "dark";

const variants: Record<BadgeVariant, string> = {
  accent: "bg-accent-soft text-text-accent",
  // Contorno por fuera (ring), como el "outside stroke" del diseño: no cambia el tamaño
  neutral: "ring-1 ring-border text-text-muted",
  success: "bg-success-soft text-text-success",
  dark: "bg-ink text-paper",
};

type BadgeProps = {
  variant?: BadgeVariant;
  className?: string;
  children: ReactNode;
};

export function Badge({ variant = "accent", className = "", children }: BadgeProps) {
  return (
    <span
      className={`inline-flex items-center rounded-pill px-3 py-1.5 text-label whitespace-nowrap ${variants[variant]} ${className}`}
    >
      {children}
    </span>
  );
}
