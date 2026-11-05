import Link from "next/link";
import { Logo } from "@/components/Logo";

export function Footer() {
  return (
    <footer className="on-dark bg-ink text-paper">
      <div className="container-page flex flex-col items-start gap-4 py-10 md:flex-row md:items-center md:justify-between">
        <Link href="/" aria-label="Gancho, inicio" className="flex rounded-sm">
          <Logo variant="inverse" />
        </Link>
        <p className="text-small">© 2026 Gancho · Hecho para freelancers</p>
      </div>
    </footer>
  );
}
