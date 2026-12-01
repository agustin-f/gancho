# Gancho

**Propuestas freelance que se leen hasta el final.**

Gancho ayuda a freelancers de Workana y Fiverr a escribir propuestas específicas y consistentes, con un método de 4 partes incorporado al producto: gancho, comprensión del problema, solución y valor, y cierre.

🔗 **Demo en vivo:** [gancho-delta.vercel.app](https://gancho-delta.vercel.app)
📐 **Caso de Product Design:** [Gancho en Behance](https://www.behance.net/gallery/259310107/Gancho-Product-Design-de-datos-reales-a-MVP)

> Proyecto de portfolio. La generación usa plantillas (IA simulada) y los pagos funcionan en modo prueba de Stripe: podés probar el plan Pro con la tarjeta `4242 4242 4242 4242`.

## Por qué existe

En 9 semanas envié 573 propuestas en Workana. Cuando empecé a escribirlas con una estructura fija de 4 partes, mi tasa de respuesta pasó de 1,3 % a 15,3 %. Gancho convierte ese método en un producto, para que cualquier freelancer pueda aplicarlo sin armar su propio template.

## Qué hace

- **Generador:** pegás la descripción del proyecto, el cliente, el presupuesto y el tono, y obtenés una propuesta en 4 bloques.
- **Chequeo de reglas:** avisa si hay enlaces o datos de contacto, que las plataformas no permiten.
- **Panel:** historial de propuestas con su estado (borrador, enviada, ganada).
- **Planes:** Gratis (5 propuestas por mes) y Pro (USD 9 por mes, ilimitadas), con pagos por Stripe.
- **Cuentas:** registro, confirmación por email y recuperación de contraseña.

## Stack

- [Next.js 16](https://nextjs.org) (App Router) + React 19 + Tailwind CSS 4
- [Supabase](https://supabase.com): autenticación y base de datos Postgres con RLS
- [Stripe](https://stripe.com): suscripciones en modo prueba, con webhook
- [Vercel](https://vercel.com): deploy y tarea diaria (`/api/keepalive`) para que Supabase no pause el proyecto
- Diseño en Figma y desarrollo con Claude Code

## Correr en local

```bash
npm install
cp .env.example .env.local   # completá las claves de Supabase y Stripe
npm run dev                  # http://localhost:3100
```

---

Diseñado y desarrollado por **Agustín José Farisano** · [Behance](https://www.behance.net/afarisano) · [LinkedIn](https://www.linkedin.com/in/afarisano/)
