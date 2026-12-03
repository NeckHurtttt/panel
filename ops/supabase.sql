-- xGol+: cuentas (sincronización entre dispositivos) y conteo de visitas. Va PRIMERO, antes de supabase-2.sql y supabase-3.sql.
-- Se pega entero en Supabase → SQL Editor → New query → Run. Se puede correr más de una vez.
-- Reconstruido a partir de lo que usa index.html (sbPush, sbPull, anSend): revisarlo contra la base real antes de usarlo en una nueva.

-- 1) estado_usuario: una fila por usuario con todo su panel (favoritos, chats, marcas, aprendizajes, preferencias).
create table if not exists public.estado_usuario (
  user_id uuid primary key references auth.users (id) on delete cascade,
  datos jsonb not null default '{}'::jsonb,
  actualizado timestamptz not null default now(),
  constraint datos_tamano check (pg_column_size(datos) < 2000000)
);

alter table public.estado_usuario enable row level security;

drop policy if exists "ver lo mio" on public.estado_usuario;
drop policy if exists "crear lo mio" on public.estado_usuario;
drop policy if exists "cambiar lo mio" on public.estado_usuario;
drop policy if exists "borrar lo mio" on public.estado_usuario;
create policy "ver lo mio" on public.estado_usuario for select to authenticated using (user_id = (select auth.uid()));
create policy "crear lo mio" on public.estado_usuario for insert to authenticated with check (user_id = (select auth.uid()));
create policy "cambiar lo mio" on public.estado_usuario for update to authenticated using (user_id = (select auth.uid())) with check (user_id = (select auth.uid()));
create policy "borrar lo mio" on public.estado_usuario for delete to authenticated using (user_id = (select auth.uid()));

revoke all on public.estado_usuario from anon, authenticated;
grant select, insert, update, delete on public.estado_usuario to authenticated;

-- la fecha la pone la base, no el navegador
create or replace function public.estado_usuario_fecha() returns trigger language plpgsql set search_path = '' as $$
begin
  new.actualizado := now();
  return new;
end $$;
drop trigger if exists estado_usuario_fecha on public.estado_usuario;
create trigger estado_usuario_fecha before insert or update on public.estado_usuario
  for each row execute function public.estado_usuario_fecha();

-- 2) visitas: qué secciones se abren, en teléfono o computadora y con o sin cuenta. Sin datos personales.
-- Cualquiera puede sumar; nadie puede leerlas desde el panel (solo vos en el SQL Editor o en Table Editor).
create table if not exists public.visitas (
  id bigint generated always as identity primary key,
  seccion text not null check (length(seccion) <= 40),
  disp text not null check (disp in ('movil', 'pc')),
  cuenta boolean not null default false,
  creado timestamptz not null default now()
);

alter table public.visitas enable row level security;

drop policy if exists "sumar visitas" on public.visitas;
create policy "sumar visitas" on public.visitas for insert to anon, authenticated with check (true);

revoke all on public.visitas from anon, authenticated;
grant insert (seccion, disp, cuenta) on public.visitas to anon, authenticated;

-- tope para que nadie llene la tabla a propósito: como máximo 3000 visitas por hora en total
create or replace function public.visitas_control() returns trigger language plpgsql security definer set search_path = '' as $$
begin
  if (select count(*) from public.visitas where creado > now() - interval '1 hour') >= 3000 then
    return null;  -- se descarta en silencio
  end if;
  new.creado := now();
  return new;
end $$;
drop trigger if exists visitas_control on public.visitas;
create trigger visitas_control before insert on public.visitas for each row execute function public.visitas_control();
create index if not exists visitas_creado on public.visitas (creado);
