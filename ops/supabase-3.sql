-- xGol+: mensajes del formulario "Escribinos" del panel.
-- Se pega entero en Supabase → SQL Editor → New query → Run. Se puede correr más de una vez.
-- Cualquiera puede mandar un mensaje (con o sin cuenta); nadie puede leerlos desde el panel: solo vos en el SQL Editor o en Table Editor.

create table if not exists public.consultas (
  id bigint generated always as identity primary key,
  creado timestamptz not null default now(),
  tipo text not null check (tipo in ('consulta', 'error en los datos', 'sugerencia', 'otro')),
  mensaje text not null check (length(mensaje) between 5 and 2000),
  responder_a text check (responder_a is null or (length(responder_a) <= 200 and responder_a ~ '^[^@\s]+@[^@\s]+\.[^@\s]+$')),
  autor uuid default auth.uid() references auth.users (id) on delete set null,
  leido boolean not null default false
);

alter table public.consultas enable row level security;
drop policy if exists "mandar consultas" on public.consultas;
create policy "mandar consultas" on public.consultas for insert to anon, authenticated with check (true);
revoke all on public.consultas from anon, authenticated;
grant insert (tipo, mensaje, responder_a) on public.consultas to anon, authenticated;

-- la fecha y el autor los pone la base; tope general contra el correo basura: 60 mensajes por hora entre todos
create or replace function public.consultas_control() returns trigger language plpgsql security definer set search_path = '' as $$
begin
  if (select count(*) from public.consultas where creado > now() - interval '1 hour') >= 60 then
    raise exception 'Hay muchos mensajes en este momento. Probá en un rato.';
  end if;
  new.creado := now();
  new.autor := auth.uid();
  new.leido := false;
  return new;
end $$;
drop trigger if exists consultas_control on public.consultas;
create trigger consultas_control before insert on public.consultas for each row execute function public.consultas_control();

-- Para leerlos (SQL Editor):
-- select id, creado at time zone 'America/La_Paz' as hora, tipo, mensaje, responder_a from public.consultas where not leido order by creado desc;
-- marcar como leído:  update public.consultas set leido = true where id = 1;
