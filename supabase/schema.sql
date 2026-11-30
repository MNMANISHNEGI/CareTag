-- CareTag database. Paste this whole file into Supabase > SQL Editor and press Run.
-- It is safe to run again after an update: existing animals are kept.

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

-- Up to 4 photos besides the main one (5 in total).
alter table public.animals add column if not exists more_photos text[] not null default '{}'
  check (
    cardinality(more_photos) <= 4
    and array_position(more_photos, null) is null
    and char_length(array_to_string(more_photos, '')) <= 800000
  );

alter table public.animals enable row level security;

-- A caretaker can only see and change their own animals.
drop policy if exists "owner full access" on public.animals;
create policy "owner full access" on public.animals
  for all to authenticated
  using (owner_id = auth.uid())
  with check (owner_id = auth.uid());

grant select, insert, update, delete on public.animals to authenticated;

-- Stops one account from flooding the site with fake tags.
create or replace function public.limit_animals_per_owner()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  -- One insert at a time per owner, so parallel requests cannot slip past the limit.
  perform pg_advisory_xact_lock(hashtext(new.owner_id::text));
  if (select count(*) from public.animals where owner_id = new.owner_id) >= 20 then
    raise exception 'You have reached the limit of 20 animals for one account.';
  end if;
  return new;
end
$$;

drop trigger if exists limit_animals on public.animals;
create trigger limit_animals
  before insert on public.animals
  for each row execute function public.limit_animals_per_owner();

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
