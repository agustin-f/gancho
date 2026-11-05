import type { Metadata } from "next";
import { Bricolage_Grotesque, DM_Sans, Instrument_Serif } from "next/font/google";
import "./globals.css";

// Títulos
const bricolage = Bricolage_Grotesque({
  variable: "--font-bricolage",
  subsets: ["latin"],
  // Fuente variable con eje de tamaño óptico: en tamaños grandes el navegador
  // usa letras más compactas (como en el diseño de Figma).
  axes: ["opsz"],
  display: "swap",
});

// Palabras destacadas (solo itálica)
const instrumentSerif = Instrument_Serif({
  variable: "--font-instrument",
  subsets: ["latin"],
  weight: "400",
  style: "italic",
  display: "swap",
});

// Texto e interfaz
const dmSans = DM_Sans({
  variable: "--font-dm-sans",
  subsets: ["latin"],
  weight: ["400", "500", "600"],
  display: "swap",
});

export const metadata: Metadata = {
  title: "Gancho — Propuestas que enganchan desde la primera línea",
  description:
    "Pegá la descripción del proyecto y Gancho escribe una propuesta clara, específica y lista para enviar en Workana y Fiverr.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="es"
      className={`${bricolage.variable} ${instrumentSerif.variable} ${dmSans.variable} antialiased`}
    >
      <body className="min-h-dvh">{children}</body>
    </html>
  );
}
