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

-- ---------------------------------------------------------------------------
-- Spot & adopt (sightings), Paw-blog (stories) and reports.
-- Nobody can read these tables directly. The public reads through the functions
-- below, which never expose the author's account id or hidden items.
-- ---------------------------------------------------------------------------

create table if not exists public.spots (
  id           uuid primary key default gen_random_uuid(),
  owner_id     uuid not null default auth.uid() references auth.users (id) on delete cascade,
  species      text not null default 'Puppy' check (species in ('Puppy', 'Kitten', 'Dog', 'Cat', 'Other')),
  area         text not null check (char_length(area) between 1 and 100),
  lat          double precision check (lat between -90 and 90),
  lng          double precision check (lng between -180 and 180),
  description  text not null default '' check (char_length(description) <= 500),
  poster_name  text not null check (char_length(poster_name) between 1 and 40),
  poster_phone text not null check (poster_phone ~ '^[0-9]{10,15}$'),
  photos       text[] not null check (
                 cardinality(photos) between 1 and 3
                 and array_position(photos, null) is null
                 and char_length(array_to_string(photos, '')) <= 360000
               ),
  thumb        text not null default '' check (char_length(thumb) <= 40000),
  status       text not null default 'open' check (status in ('open', 'adopted')),
  hidden       boolean not null default false,
  listed_at    timestamptz not null default now(),
  check ((lat is null) = (lng is null))
);

create table if not exists public.posts (
  id         uuid primary key default gen_random_uuid(),
  owner_id   uuid not null default auth.uid() references auth.users (id) on delete cascade,
  author     text not null check (char_length(author) between 1 and 40),
  title      text not null check (char_length(title) between 1 and 100),
  body       text not null check (char_length(body) between 1 and 4000),
  photo      text not null default '' check (char_length(photo) <= 120000),
  thumb      text not null default '' check (char_length(thumb) <= 40000),
  hidden     boolean not null default false,
  created_at timestamptz not null default now()
);

-- Several different people reporting something hides it until the site owner looks.
create table if not exists public.reports (
  id         uuid primary key default gen_random_uuid(),
  reporter   uuid not null default auth.uid() references auth.users (id) on delete cascade,
  kind       text not null check (kind in ('spot', 'post')),
  target     uuid not null,
  reason     text not null default '' check (char_length(reason) <= 200),
  created_at timestamptz not null default now(),
  unique (reporter, kind, target)
);

create index if not exists spots_listed_at on public.spots (listed_at desc);
create index if not exists posts_created_at on public.posts (created_at desc);

alter table public.spots enable row level security;
alter table public.posts enable row level security;
alter table public.reports enable row level security;

drop policy if exists "owner full access" on public.spots;
create policy "owner full access" on public.spots
  for all to authenticated
  using (owner_id = auth.uid())
  with check (owner_id = auth.uid());

drop policy if exists "owner full access" on public.posts;
create policy "owner full access" on public.posts
  for all to authenticated
  using (owner_id = auth.uid())
  with check (owner_id = auth.uid());

drop policy if exists "report as yourself" on public.reports;
create policy "report as yourself" on public.reports
  for insert to authenticated
  with check (reporter = auth.uid());

-- Column by column, so an author cannot unhide their own item or change who owns it.
revoke all on public.spots, public.posts, public.reports from anon, authenticated;
grant select, delete on public.spots, public.posts to authenticated;
grant insert (species, area, lat, lng, description, poster_name, poster_phone, photos, thumb)
  on public.spots to authenticated;
grant update (species, area, lat, lng, description, poster_name, poster_phone, photos, thumb, status)
  on public.spots to authenticated;
grant insert (author, title, body, photo, thumb) on public.posts to authenticated;
grant update (author, title, body, photo, thumb) on public.posts to authenticated;
grant insert (kind, target, reason) on public.reports to authenticated;

-- Per-account limits against flooding.
create or replace function public.limit_rows_per_owner()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  n integer;
begin
  perform pg_advisory_xact_lock(hashtext(tg_table_name || new.owner_id::text));
  execute format('select count(*) from public.%I where owner_id = $1', tg_table_name)
    into n using new.owner_id;
  if n >= tg_argv[0]::integer then
    raise exception 'You have reached the limit of % %.', tg_argv[0], tg_argv[1];
  end if;
  return new;
end
$$;

drop trigger if exists limit_spots on public.spots;
create trigger limit_spots
  before insert on public.spots
  for each row execute function public.limit_rows_per_owner(15, 'sightings');

drop trigger if exists limit_posts on public.posts;
create trigger limit_posts
  before insert on public.posts
  for each row execute function public.limit_rows_per_owner(30, 'stories');

-- Three different reporters hide the item.
create or replace function public.hide_reported()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  if (select count(*) from public.reports where kind = new.kind and target = new.target) >= 3 then
    if new.kind = 'spot' then
      update public.spots set hidden = true where id = new.target;
    else
      update public.posts set hidden = true where id = new.target;
    end if;
  end if;
  return null;
end
$$;

drop trigger if exists hide_reported on public.reports;
create trigger hide_reported
  after insert on public.reports
  for each row execute function public.hide_reported();

-- Public reading. Sightings stay listed for 45 days unless their author renews them.
create or replace function public.list_spots(p_before timestamptz default null, p_limit integer default 12)
returns jsonb
language sql
stable
security definer
set search_path = public
as $$
  select coalesce(jsonb_agg(to_jsonb(r) order by r.listed_at desc), '[]'::jsonb)
  from (
    select s.id, s.species, s.area, s.status, s.thumb, s.listed_at
    from public.spots s
    where not s.hidden
      and s.listed_at > now() - interval '45 days'
      and (p_before is null or s.listed_at < p_before)
    order by s.listed_at desc
    limit least(greatest(p_limit, 1), 24)
  ) r
$$;

create or replace function public.get_spot(p_id uuid)
returns jsonb
language sql
stable
security definer
set search_path = public
as $$
  select to_jsonb(s) - 'owner_id' - 'hidden'
  from public.spots s
  where s.id = p_id and not s.hidden and s.listed_at > now() - interval '45 days'
$$;

create or replace function public.list_posts(p_before timestamptz default null, p_limit integer default 12)
returns jsonb
language sql
stable
security definer
set search_path = public
as $$
  select coalesce(jsonb_agg(to_jsonb(r) order by r.created_at desc), '[]'::jsonb)
  from (
    select p.id, p.title, p.author, p.thumb, left(p.body, 160) as excerpt, p.created_at
    from public.posts p
    where not p.hidden
      and (p_before is null or p.created_at < p_before)
    order by p.created_at desc
    limit least(greatest(p_limit, 1), 24)
  ) r
$$;

create or replace function public.get_post(p_id uuid)
returns jsonb
language sql
stable
security definer
set search_path = public
as $$
  select to_jsonb(p) - 'owner_id' - 'hidden'
  from public.posts p
  where p.id = p_id and not p.hidden
$$;

-- An author can put a sighting back at the top, at most once a day.
create or replace function public.renew_spot(p_id uuid)
returns void
language sql
security definer
set search_path = public
as $$
  update public.spots set listed_at = now()
  where id = p_id and owner_id = auth.uid() and listed_at < now() - interval '1 day'
$$;

revoke all on function public.list_spots(timestamptz, integer) from public;
revoke all on function public.get_spot(uuid) from public;
revoke all on function public.list_posts(timestamptz, integer) from public;
revoke all on function public.get_post(uuid) from public;
revoke all on function public.renew_spot(uuid) from public;
grant execute on function public.list_spots(timestamptz, integer) to anon, authenticated;
grant execute on function public.get_spot(uuid) to anon, authenticated;
grant execute on function public.list_posts(timestamptz, integer) to anon, authenticated;
grant execute on function public.get_post(uuid) to anon, authenticated;
grant execute on function public.renew_spot(uuid) to authenticated;
