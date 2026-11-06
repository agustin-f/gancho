import Link from "next/link";
import { Button } from "@/components/Button";
import { Logo } from "@/components/Logo";

const links = [
  { href: "#como-funciona", label: "Cómo funciona" },
  { href: "#metodo", label: "El método" },
  { href: "#precios", label: "Precios" },
];

export function Nav() {
  return (
    <header>
      <nav
        aria-label="Principal"
        className="container-page flex items-center justify-between py-[17px] lg:py-6"
      >
        <Link href="/" aria-label="Gancho, inicio" className="flex rounded-sm">
          <Logo />
        </Link>

        <ul className="hidden items-center gap-9 lg:flex">
          {links.map((link) => (
            <li key={link.href}>
              <a
                href={link.href}
                className="rounded-sm text-body text-ink transition-colors hover:text-text-accent"
              >
                {link.label}
              </a>
            </li>
          ))}
        </ul>

        {/* Mobile: solo "Ingresar" con contorno. Desde tablet: ghost + CTA principal.
            La visibilidad va en un contenedor para no pisar el display del botón. */}
        <div className="md:hidden">
          <Button href="/login" variant="secondary">
            Ingresar
          </Button>
        </div>
        <div className="hidden items-center gap-5 md:flex">
          <Button href="/login" variant="ghost">
            Ingresar
          </Button>
          <Button href="/registro">Probar gratis</Button>
        </div>
      </nav>
    </header>
  );
}
