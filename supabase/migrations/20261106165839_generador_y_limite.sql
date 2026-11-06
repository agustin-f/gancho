-- =============================================================================
-- Etapa 3a · Generador y límite del plan gratis
--
-- 1. proposals guarda el tono, los 4 bloques por separado y un estado.
-- 2. El "mes" se calcula en hora de Argentina (antes era UTC).
-- 3. El límite de 5 propuestas/mes del plan free lo hace cumplir LA BASE,
--    con un trigger: nadie lo puede saltear, ni llamando a la API directo.
-- =============================================================================


-- -----------------------------------------------------------------------------
-- 1. Columnas nuevas
-- -----------------------------------------------------------------------------
alter table public.proposals
  add column tone text not null default 'profesional'
    check (tone in ('profesional', 'cercano', 'directo')),
  -- Los 4 párrafos del modelo. proposal_text sigue siendo el texto completo (el que se copia).
  add column hook          text not null default '' check (char_length(hook) <= 2000),
  add column understanding text not null default '' check (char_length(understanding) <= 2000),
  add column solution      text not null default '' check (char_length(solution) <= 2000),
  add column closing       text not null default '' check (char_length(closing) <= 2000),
  -- Seguimiento: el usuario marca si la envió o si la ganó
  add column status text not null default 'borrador'
    check (status in ('borrador', 'enviada', 'ganada'));

-- Permisos de las columnas nuevas (con "expose new tables" desactivado, nada es automático)
grant insert (tone, hook, understanding, solution, closing)
  on table public.proposals to authenticated;
-- El estado se puede cambiar; nada más de lo generado.
grant update (status) on table public.proposals to authenticated;


-- -----------------------------------------------------------------------------
-- 2. Inicio del mes en hora de Argentina
-- -----------------------------------------------------------------------------
-- Un único lugar para la regla "qué cuenta como este mes", que usan el trigger
-- y la función de uso. Así la app y la base nunca cuentan distinto.
create function public.current_month_start()
returns timestamptz
language sql
stable
set search_path = ''
as $$
  select date_trunc('month', now() at time zone 'America/Argentina/Buenos_Aires')
         at time zone 'America/Argentina/Buenos_Aires';
$$;

revoke execute on function public.current_month_start() from public, anon;
grant execute on function public.current_month_start() to authenticated;

-- La función de uso existente pasa a usar la misma regla
create or replace function public.proposals_used_this_month()
returns integer
language sql
stable
security invoker
set search_path = ''
as $$
  select count(*)::integer
  from public.proposals
  where user_id = (select auth.uid())
    and created_at >= public.current_month_start();
$$;


-- -----------------------------------------------------------------------------
-- 3. Límite mensual del plan free (5 propuestas)
-- -----------------------------------------------------------------------------
-- Corre ANTES de cada INSERT en proposals. Si el usuario es free y ya tiene 5
-- este mes, cancela el INSERT con el error 'monthly_limit_reached'.
--
-- pg_advisory_xact_lock: si llegan dos inserts del mismo usuario a la vez
-- (doble clic, dos pestañas), el segundo espera a que termine el primero.
-- Sin esto, los dos podrían contar 4 y pasar, quedando 6.
--
-- security definer: necesita leer el plan aunque cambien los permisos del
-- usuario; set search_path = '' por la misma razón que en handle_new_user.
create function public.enforce_monthly_limit()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  free_limit constant integer := 5;  -- mismo valor que FREE_MONTHLY_LIMIT en lib/plans.ts
  user_plan text;
  used integer;
begin
  perform pg_advisory_xact_lock(hashtextextended(new.user_id::text, 0));

  select plan into user_plan from public.profiles where id = new.user_id;
  if user_plan = 'pro' then
    return new;
  end if;

  select count(*) into used
  from public.proposals
  where user_id = new.user_id
    and created_at >= public.current_month_start();

  if used >= free_limit then
    raise exception 'monthly_limit_reached'
      using errcode = 'P0001',
            hint = 'El plan gratis permite 5 propuestas por mes.';
  end if;

  return new;
end;
$$;

revoke execute on function public.enforce_monthly_limit() from public, anon, authenticated;

create trigger enforce_monthly_limit
  before insert on public.proposals
  for each row execute function public.enforce_monthly_limit();
