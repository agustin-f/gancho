import { FinalCta } from "@/components/sections/FinalCta";
import { Footer } from "@/components/sections/Footer";
import { Hero } from "@/components/sections/Hero";
import { HowItWorks } from "@/components/sections/HowItWorks";
import { Method } from "@/components/sections/Method";
import { Nav } from "@/components/sections/Nav";
import { Pricing } from "@/components/sections/Pricing";

export default function Home() {
  return (
    <>
      <a
        href="#contenido"
        className="sr-only rounded-sm bg-ink px-4 py-2 text-paper focus:not-sr-only focus:fixed focus:top-4 focus:left-4 focus:z-50"
      >
        Saltar al contenido
      </a>
      <Nav />
      <main id="contenido">
        <Hero />
        <HowItWorks />
        <Method />
        <Pricing />
        <FinalCta />
      </main>
      <Footer />
    </>
  );
}
