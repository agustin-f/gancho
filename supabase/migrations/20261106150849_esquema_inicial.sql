-- =============================================================================
-- Etapa 2 · Esquema inicial de Gancho: perfiles y propuestas
--
-- Seguridad en dos capas (las dos tienen que dejar pasar una operación):
--   1. GRANT  → qué operaciones puede intentar cada rol sobre cada tabla/columna.
--   2. RLS    → sobre qué filas puede hacerlas (solo las propias).
--
-- Roles de Supabase:
--   anon          → visitante sin sesión (clave pública sin login). No recibe nada.
--   authenticated → usuario logueado. Recibe lo mínimo necesario.
--   service_role  → clave secreta, saltea RLS. No se usa desde la app.
-- =============================================================================


-- -----------------------------------------------------------------------------
-- 1. PROFILES: un perfil por usuario, creado automáticamente al registrarse
-- -----------------------------------------------------------------------------
create table public.profiles (
  -- Mismo id que el usuario de auth. Si se borra la cuenta, se borra el perfil.
  id         uuid primary key references auth.users (id) on delete cascade,
  name       text not null default '' check (char_length(name) <= 80),
  -- Solo 'free' o 'pro'. Lo va a cambiar Stripe (Etapa 4) desde el servidor.
  plan       text not null default 'free' check (plan in ('free', 'pro')),
  created_at timestamptz not null default now()
);

comment on table public.profiles is 'Datos públicos de cada usuario. Se crea con el trigger on_auth_user_created.';

alter table public.profiles enable row level security;

-- Permisos: arrancamos de cero y damos solo lo necesario.
revoke all on table public.profiles from public, anon, authenticated;
-- Puede leer su perfil…
grant select on table public.profiles to authenticated;
-- …y modificar SOLO la columna name. Sin permiso sobre plan, un UPDATE que
-- intente cambiarlo falla con "permission denied", aunque RLS lo dejara pasar.
grant update (name) on table public.profiles to authenticated;
-- Sin INSERT (lo hace el trigger) ni DELETE (se borra junto con la cuenta).

create policy "Cada usuario ve solo su perfil"
  on public.profiles for select
  to authenticated
  using ((select auth.uid()) = id);

create policy "Cada usuario edita solo su perfil"
  on public.profiles for update
  to authenticated
  using ((select auth.uid()) = id)
  with check ((select auth.uid()) = id);


-- -----------------------------------------------------------------------------
-- 2. Trigger: crear el perfil cuando alguien se registra
-- -----------------------------------------------------------------------------
-- security definer: corre con los permisos del dueño de la función (no del
-- usuario), porque el usuario no tiene INSERT sobre profiles.
-- search_path = '': obliga a escribir nombres completos (public.profiles) para
-- que nadie pueda "colar" una tabla con el mismo nombre en otro schema.
create function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  insert into public.profiles (id, name)
  values (
    new.id,
    -- El nombre llega desde el formulario de registro (metadata del usuario).
    -- Es un dato que manda el usuario: lo limpiamos y recortamos.
    left(trim(coalesce(new.raw_user_meta_data ->> 'name', '')), 80)
  );
  return new;
end;
$$;

-- Nadie puede llamar a esta función directamente; solo la usa el trigger.
revoke execute on function public.handle_new_user() from public, anon, authenticated;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();


-- -----------------------------------------------------------------------------
-- 3. PROPOSALS: las propuestas que genera cada usuario
-- -----------------------------------------------------------------------------
create table public.proposals (
  id                  uuid primary key default gen_random_uuid(),
  -- Por defecto, el usuario logueado. RLS igual verifica que coincida.
  user_id             uuid not null default auth.uid()
                        references public.profiles (id) on delete cascade,
  project_title       text not null check (char_length(project_title) between 1 and 200),
  client_name         text check (char_length(client_name) <= 120),
  -- Texto libre: en Workana/Fiverr suele ser un rango ("USD 250–500").
  budget              text check (char_length(budget) <= 60),
  project_description text not null check (char_length(project_description) <= 10000),
  proposal_text       text not null check (char_length(proposal_text) <= 10000),
  created_at          timestamptz not null default now()
);

comment on table public.proposals is 'Propuestas generadas. El uso mensual se calcula contando filas.';

-- Acelera "mis propuestas, de la más nueva a la más vieja" y el conteo mensual.
create index proposals_user_id_created_at_idx
  on public.proposals (user_id, created_at desc);

alter table public.proposals enable row level security;

revoke all on table public.proposals from public, anon, authenticated;
grant select on table public.proposals to authenticated;
-- INSERT solo de las columnas de contenido: id, user_id y created_at los pone
-- la base (no se puede inventar una fecha para "esquivar" el límite mensual).
grant insert (project_title, client_name, budget, project_description, proposal_text)
  on table public.proposals to authenticated;
-- UPDATE de las mismas columnas: no se puede "pasar" una propuesta a otro usuario.
grant update (project_title, client_name, budget, project_description, proposal_text)
  on table public.proposals to authenticated;
-- Sin DELETE por ahora: borrar propuestas bajaría el conteo del mes y permitiría
-- saltear el límite del plan gratis. Lo decidimos cuando armemos el panel.

create policy "Cada usuario ve solo sus propuestas"
  on public.proposals for select
  to authenticated
  using ((select auth.uid()) = user_id);

create policy "Cada usuario crea propuestas solo a su nombre"
  on public.proposals for insert
  to authenticated
  with check ((select auth.uid()) = user_id);

create policy "Cada usuario edita solo sus propuestas"
  on public.proposals for update
  to authenticated
  using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);


-- -----------------------------------------------------------------------------
-- 4. Uso del mes: cuántas propuestas creó el usuario logueado este mes
-- -----------------------------------------------------------------------------
-- security invoker: corre con los permisos de quien la llama, así que RLS
-- aplica y solo puede contar sus propias propuestas. El mes se calcula en UTC.
create function public.proposals_used_this_month()
returns integer
language sql
stable
security invoker
set search_path = ''
as $$
  select count(*)::integer
  from public.proposals
  where user_id = (select auth.uid())
    and created_at >= date_trunc('month', now());
$$;

revoke execute on function public.proposals_used_this_month() from public, anon;
grant execute on function public.proposals_used_this_month() to authenticated;
