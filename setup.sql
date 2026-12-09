-- Daily Dharma: Tabelle fuer Konten.
-- Einfuegen in Supabase unter "SQL Editor" und "Run" tippen.
-- Das Skript ist wiederholbar: es kann beliebig oft ausgefuehrt werden und stellt immer denselben Soll-Zustand her.

-- 1. Tabelle -----------------------------------------------------------------
create table if not exists public.user_data (
  user_id    uuid primary key references auth.users(id) on delete cascade,
  data       jsonb not null default '{}'::jsonb,
  updated_at timestamptz not null default now()
);

-- Pruefungen immer neu setzen (auch wenn die Tabelle aus einer aelteren Version stammt)
alter table public.user_data drop constraint if exists user_data_size;
alter table public.user_data add  constraint user_data_size
  check (octet_length(data::text) < 500000);
alter table public.user_data drop constraint if exists user_data_is_object;
alter table public.user_data add  constraint user_data_is_object
  check (jsonb_typeof(data) = 'object');

-- 2. Row Level Security -------------------------------------------------------
alter table public.user_data enable row level security;

-- Rechte auf Tabellenebene: nur angemeldete Nutzer, nur die vier noetigen Befehle.
-- (Supabase vergibt von sich aus mehr Rechte, auch an anon. Hier wird das zurueckgenommen.)
revoke all on table public.user_data from public;
revoke all on table public.user_data from anon;
revoke all on table public.user_data from authenticated;
grant select, insert, update, delete on table public.user_data to authenticated;

-- Policies neu anlegen
drop policy if exists "own select" on public.user_data;
drop policy if exists "own insert" on public.user_data;
drop policy if exists "own update" on public.user_data;
drop policy if exists "own delete" on public.user_data;
drop policy if exists "no anonymous users" on public.user_data;

create policy "own select" on public.user_data
  for select to authenticated
  using ((select auth.uid()) = user_id);

create policy "own insert" on public.user_data
  for insert to authenticated
  with check ((select auth.uid()) = user_id);

create policy "own update" on public.user_data
  for update to authenticated
  using      ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);

create policy "own delete" on public.user_data
  for delete to authenticated
  using ((select auth.uid()) = user_id);

-- Zusaetzliche Sperre: anonyme Supabase-Sitzungen ("Anonymous sign-ins") bekommen keinen Zugriff,
-- falls diese Option im Dashboard je versehentlich aktiviert wird.
create policy "no anonymous users" on public.user_data
  as restrictive
  for all to authenticated
  using (coalesce((select auth.jwt() ->> 'is_anonymous'), 'false') <> 'true');

-- 3. Zeitstempel serverseitig setzen (nicht dem Client vertrauen) -------------
create or replace function public.user_data_touch()
returns trigger language plpgsql set search_path = ''
as $$ begin new.updated_at := now(); return new; end; $$;

revoke all on function public.user_data_touch() from public, anon, authenticated;

drop trigger if exists user_data_touch on public.user_data;
create trigger user_data_touch
  before insert or update on public.user_data
  for each row execute function public.user_data_touch();

-- 4. Konto selbst loeschen ----------------------------------------------------
-- Loescht ueber "on delete cascade" auch die Zeile in user_data.
-- security definer + leerer search_path: alle Objekte sind mit Schema angegeben.
-- Es wird ausschliesslich die Zeile des aufrufenden Nutzers (auth.uid()) geloescht.
create or replace function public.delete_my_account()
returns void
language sql
security definer
set search_path = ''
as $$
  delete from auth.users where id = (select auth.uid());
$$;

revoke all on function public.delete_my_account() from public;
revoke all on function public.delete_my_account() from anon;
grant execute on function public.delete_my_account() to authenticated;
