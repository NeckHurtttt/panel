-- Panel de fútbol: aprendizajes compartidos (base común).
-- Se pega entero en Supabase → SQL Editor → New query → Run. Se puede correr más de una vez.
-- Un cierre calificado por partido (la clave es fecha|local|visitante): el primero que llega queda; los demás no lo duplican.
-- Todos pueden leer (los aprendizajes no son datos personales); solo los usuarios con cuenta pueden sumar,
-- y solo partidos de los últimos días (así nadie puede inventar un historial viejo). Nadie puede cambiar ni borrar lo que ya está.

create table if not exists public.cierres_comunes (
  k text primary key,
  c jsonb not null,
  autor uuid default auth.uid() references auth.users (id) on delete set null,
  creado timestamptz not null default now(),
  constraint k_formato check (k ~ '^\d{4}-\d{2}-\d{2}\|[^|]+\|[^|]+$' and length(k) < 200),
  constraint c_tamano check (pg_column_size(c) < 8000)
);

alter table public.cierres_comunes enable row level security;

drop policy if exists "leer todos" on public.cierres_comunes;
drop policy if exists "sumar con cuenta" on public.cierres_comunes;
create policy "leer todos" on public.cierres_comunes for select to anon, authenticated using (true);
create policy "sumar con cuenta" on public.cierres_comunes for insert to authenticated with check (autor = (select auth.uid()));

revoke all on public.cierres_comunes from anon, authenticated;
grant select on public.cierres_comunes to anon, authenticated;
grant insert on public.cierres_comunes to authenticated;

-- solo partidos de los últimos 4 días; el autor y la fecha los pone la base
create or replace function public.cierres_comunes_control() returns trigger language plpgsql set search_path = '' as $$
begin
  if to_date(left(new.k, 10), 'YYYY-MM-DD') < (now() at time zone 'America/La_Paz')::date - 4
     or to_date(left(new.k, 10), 'YYYY-MM-DD') > (now() at time zone 'America/La_Paz')::date + 1 then
    raise exception 'Solo se suman partidos de los últimos días';
  end if;
  new.autor := auth.uid();
  new.creado := now();
  return new;
end $$;
drop trigger if exists cierres_comunes_control on public.cierres_comunes;
create trigger cierres_comunes_control before insert on public.cierres_comunes for each row execute function public.cierres_comunes_control();

-- Para el administrador: cuántos cierres hay y quién sumó cada uno.
-- select count(*) from public.cierres_comunes;
-- select k, u.email, creado from public.cierres_comunes c left join auth.users u on u.id = c.autor order by creado desc limit 50;

-- ============================================================
-- Estadísticas de uso con privacidad: qué secciones se abren.
-- Sin cookies ni identificadores: solo día, sección, tipo de pantalla y si había cuenta.
-- Cualquiera puede sumar (el panel lo hace solo); nadie puede leer desde el panel: solo vos en el SQL Editor.

create table if not exists public.visitas (
  id bigint generated always as identity primary key,
  dia date not null default ((now() at time zone 'America/La_Paz')::date),
  seccion text not null check (length(seccion) between 1 and 40),
  disp text not null check (disp in ('movil', 'pc')),
  cuenta boolean not null default false
);

alter table public.visitas enable row level security;
drop policy if exists "sumar visitas" on public.visitas;
create policy "sumar visitas" on public.visitas for insert to anon, authenticated with check (true);
revoke all on public.visitas from anon, authenticated;
grant insert (seccion, disp, cuenta) on public.visitas to anon, authenticated;

-- la fecha la pone la base, siempre la de hoy
create or replace function public.visitas_fecha() returns trigger language plpgsql set search_path = '' as $$
begin new.dia := (now() at time zone 'America/La_Paz')::date; return new; end $$;
drop trigger if exists visitas_fecha on public.visitas;
create trigger visitas_fecha before insert on public.visitas for each row execute function public.visitas_fecha();

-- Para verlo (SQL Editor):
-- visitas por día:            select dia, count(*) filter (where seccion like 'visita%') as visitas from public.visitas group by dia order by dia desc;
-- secciones más usadas (30 d): select seccion, count(*) as veces from public.visitas where dia > current_date - 30 group by seccion order by veces desc;
-- teléfono contra compu:       select disp, count(*) from public.visitas where seccion like 'visita%' group by disp;
