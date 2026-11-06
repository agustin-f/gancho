-- =============================================================================
-- Etapa 4 · Pagos con Stripe
--
-- Quién escribe qué:
--   - El USUARIO (rol authenticated) solo puede LEER su suscripción. No puede
--     escribir nada de facturación ni tocar su plan (eso ya estaba bloqueado).
--   - El SERVIDOR (rol service_role, clave secreta) escribe la suscripción y el
--     plan, y solo cuando Stripe lo confirma por un webhook firmado.
--
-- Como "Automatically expose new tables" está desactivado, ni siquiera
-- service_role tiene permisos automáticos: se los damos acá, solo los necesarios.
-- =============================================================================


-- -----------------------------------------------------------------------------
-- 1. SUBSCRIPTIONS: vínculo usuario ↔ cliente y suscripción de Stripe
-- -----------------------------------------------------------------------------
create table public.subscriptions (
  -- Una fila por usuario
  user_id                uuid primary key references public.profiles (id) on delete cascade,
  stripe_customer_id     text not null unique,
  stripe_subscription_id text unique,
  -- Estado tal como lo informa Stripe: active, past_due, canceled, unpaid…
  status                 text,
  price_id               text,
  -- Fin del período pagado = próxima fecha de cobro
  current_period_end     timestamptz,
  -- Si el usuario canceló, cuándo termina (sigue siendo Pro hasta esa fecha)
  cancel_at              timestamptz,
  cancel_at_period_end   boolean not null default false,
  updated_at             timestamptz not null default now()
);

comment on table public.subscriptions is
  'Estado de facturación por usuario. Solo lo escribe el servidor desde los webhooks de Stripe.';

alter table public.subscriptions enable row level security;

revoke all on table public.subscriptions from public, anon, authenticated;
-- El usuario solo lee (para la página Plan y facturación)…
grant select on table public.subscriptions to authenticated;
-- …y solo su fila.
create policy "Cada usuario ve solo su suscripción"
  on public.subscriptions for select
  to authenticated
  using ((select auth.uid()) = user_id);

-- El servidor (webhook y creación del cliente de Stripe) escribe
grant select, insert, update on table public.subscriptions to service_role;


-- -----------------------------------------------------------------------------
-- 2. STRIPE_EVENTS: eventos ya procesados (para no repetir trabajo)
-- -----------------------------------------------------------------------------
-- Stripe puede mandar el mismo evento más de una vez. Guardamos su id: si ya
-- está, no se vuelve a procesar. Ningún rol de la app la puede leer.
create table public.stripe_events (
  id           text primary key,  -- id del evento de Stripe (evt_…)
  type         text not null,
  processed_at timestamptz not null default now()
);

alter table public.stripe_events enable row level security;
revoke all on table public.stripe_events from public, anon, authenticated;
grant select, insert on table public.stripe_events to service_role;


-- -----------------------------------------------------------------------------
-- 3. El servidor puede cambiar el plan (y nada más del perfil)
-- -----------------------------------------------------------------------------
-- Solo leer id/plan y modificar la columna plan. Los usuarios siguen sin poder
-- tocarla (su GRANT UPDATE es solo sobre name).
grant select (id, plan) on table public.profiles to service_role;
grant update (plan) on table public.profiles to service_role;
