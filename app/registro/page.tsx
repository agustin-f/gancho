import type { Metadata } from "next";
import Link from "next/link";
import { AuthLayout } from "@/components/auth/AuthLayout";
import { SignupForm } from "@/components/auth/SignupForm";

export const metadata: Metadata = {
  title: "Creá tu cuenta · Gancho",
};

export default function RegistroPage() {
  return (
    <AuthLayout
      title="Creá tu cuenta gratis"
      subtitle="Empezá con 5 propuestas gratis por mes."
      footer={
        <>
          ¿Ya tenés cuenta?{" "}
          <Link href="/login" className="font-semibold text-ink underline underline-offset-2">
            Ingresá
          </Link>
        </>
      }
    >
      <SignupForm />
    </AuthLayout>
  );
}
