import Link from "next/link";
import type { ComponentProps, ReactNode } from "react";

export type ButtonVariant = "primary" | "secondary" | "ghost" | "light" | "dark";

const base =
  "inline-flex h-[52px] items-center justify-center gap-2 rounded-pill px-6 " +
  "font-sans text-body font-semibold whitespace-nowrap " +
  "transition-colors duration-150 cursor-pointer select-none " +
  "disabled:pointer-events-none disabled:opacity-50";

const variants: Record<ButtonVariant, string> = {
  // Naranja con texto oscuro (contraste ~6:1; el blanco sobre naranja daría solo ~3:1)
  primary: "bg-accent text-ink hover:bg-[#ff6f47] active:bg-[#f04d20]",
  // Contorno oscuro sobre fondo claro
  secondary:
    "border-[1.5px] border-ink text-ink hover:bg-ink/5 active:bg-ink/10",
  // Solo texto (ej. "Ingresar" en la nav de desktop)
  ghost: "px-3 text-ink hover:bg-ink/5 active:bg-ink/10",
  // Claro, para usar sobre fondos oscuros
  light: "bg-paper text-ink hover:bg-white active:bg-border",
  // Oscuro, para usar sobre fondos claros o naranja (ej. "Copiar texto")
  dark: "bg-ink text-paper hover:bg-[#2c2920] active:bg-black",
};

type CommonProps = {
  variant?: ButtonVariant;
  /** Ocupa todo el ancho disponible */
  fullWidth?: boolean;
  className?: string;
  children: ReactNode;
};

type ButtonAsLink = CommonProps & { href: string } & Omit<
    ComponentProps<typeof Link>,
    "href" | "className" | "children"
  >;
type ButtonAsButton = CommonProps & { href?: undefined } & Omit<
    ComponentProps<"button">,
    "className" | "children"
  >;

/**
 * Si recibe `href` se renderiza como link (navega); si no, como <button> (acción).
 * Así respetamos la semántica: los links llevan a otra página, los botones hacen algo.
 */
export function Button(props: ButtonAsLink | ButtonAsButton) {
  const { variant = "primary", fullWidth = false, className = "", children } = props;
  const classes = `${base} ${variants[variant]} ${fullWidth ? "w-full" : ""} ${className}`;

  if (props.href !== undefined) {
    // eslint-disable-next-line @typescript-eslint/no-unused-vars
    const { variant: _v, fullWidth: _f, className: _c, children: _ch, ...rest } = props;
    return (
      <Link {...rest} className={classes}>
        {children}
      </Link>
    );
  }

  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  const { variant: _v, fullWidth: _f, className: _c, children: _ch, type = "button", ...rest } =
    props;
  return (
    <button type={type} {...rest} className={classes}>
      {children}
    </button>
  );
}
