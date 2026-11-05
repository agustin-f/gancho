import { Button } from "@/components/Button";

export function FinalCta() {
  return (
    <section aria-labelledby="cta-title" className="focus-ring-ink bg-accent text-ink">
      <div className="container-page flex flex-col gap-[23px] py-12 lg:flex-row lg:items-center lg:justify-between lg:pt-[81px] lg:pb-[79px]">
        <h2 id="cta-title" className="max-w-[740px] text-h2 lg:text-h1">
          Tu próxima propuesta puede estar lista en 30 segundos.
        </h2>
        <Button href="/login" variant="dark" className="w-full shrink-0 md:w-auto md:self-start lg:self-auto">
          Probar Gancho gratis
        </Button>
      </div>
    </section>
  );
}
