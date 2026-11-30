-- CareTag database. Paste this whole file into Supabase > SQL Editor and press Run.

create table if not exists public.animals (
  id          uuid primary key default gen_random_uuid(),
  code        text not null unique check (code ~ '^[a-z0-9]{8}$'),
  owner_id    uuid not null default auth.uid() references auth.users (id) on delete cascade,
  name        text not null check (char_length(name) between 1 and 40),
  species     text not null default 'Dog' check (char_length(species) <= 20),
  area        text not null default '' check (char_length(area) <= 80),
  description text not null default '' check (char_length(description) <= 300),
  medical     text not null default '' check (char_length(medical) <= 300),
  vaccinated  boolean not null default false,
  sterilised  boolean not null default false,
  photo       text not null default '' check (char_length(photo) <= 200000),
  vet_name    text not null default '' check (char_length(vet_name) <= 60),
  vet_phone   text not null default '' check (char_length(vet_phone) <= 20),
  contacts    jsonb not null check (
                case when jsonb_typeof(contacts) = 'array'
                  then jsonb_array_length(contacts) between 1 and 3
                  else false
                end
                and pg_column_size(contacts) <= 1000
              ),
  active      boolean not null default true,
  created_at  timestamptz not null default now()
);

alter table public.animals enable row level security;

-- A caretaker can only see and change their own animals.
drop policy if exists "owner full access" on public.animals;
create policy "owner full access" on public.animals
  for all to authenticated
  using (owner_id = auth.uid())
  with check (owner_id = auth.uid());

grant select, insert, update, delete on public.animals to authenticated;

-- A person who scans a tag gets exactly one animal, and only with its code.
-- Nobody can list all animals or all phone numbers.
create or replace function public.get_animal(p_code text)
returns jsonb
language sql
stable
security definer
set search_path = public
as $$
  select to_jsonb(a) - 'owner_id' - 'id'
  from public.animals a
  where a.code = p_code and a.active
$$;

revoke all on function public.get_animal(text) from public;
grant execute on function public.get_animal(text) to anon, authenticated;
