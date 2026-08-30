-- ==============================================================================
-- COMBINED SCHEMA — paste this whole file into the Supabase SQL Editor and run.
-- It is migrations 0001–0004 concatenated. Safe to re-run (idempotent).
-- ==============================================================================


-- >>> supabase/migrations/0001_init.sql

-- ============================================================================
-- 0001_init — tables + indexes
-- Photography portfolio + CMS. UUID PKs, timestamptz everywhere.
-- ============================================================================

-- ---------------------------------------------------------------------------
-- categories — lightweight lookup for a project's category
-- ---------------------------------------------------------------------------
create table if not exists public.categories (
  id            uuid primary key default gen_random_uuid(),
  name          text not null unique,
  slug          text not null unique,
  display_order integer not null default 0,
  created_at    timestamptz not null default now(),
  updated_at    timestamptz not null default now()
);

-- ---------------------------------------------------------------------------
-- admin_profiles — membership here == "may write to the CMS"
-- ---------------------------------------------------------------------------
create table if not exists public.admin_profiles (
  id           uuid primary key default gen_random_uuid(),
  user_id      uuid not null unique references auth.users (id) on delete cascade,
  display_name text,
  created_at   timestamptz not null default now()
);

-- ---------------------------------------------------------------------------
-- projects — an editorial body of work; contains many photos
-- ---------------------------------------------------------------------------
create table if not exists public.projects (
  id               uuid primary key default gen_random_uuid(),
  title            text not null,
  slug             text not null unique,
  description      text,
  cover_image_url  text,
  cover_image_path text,
  year             integer,
  location         text,
  category_id      uuid references public.categories (id) on delete set null,
  featured         boolean not null default false,
  display_order    integer not null default 0,
  status           text not null default 'draft' check (status in ('draft', 'published')),
  created_at       timestamptz not null default now(),
  updated_at       timestamptz not null default now()
);

create index if not exists projects_status_idx        on public.projects (status);
create index if not exists projects_featured_idx      on public.projects (featured);
create index if not exists projects_display_order_idx on public.projects (display_order);
create index if not exists projects_category_idx      on public.projects (category_id);

-- ---------------------------------------------------------------------------
-- photos — a single photograph + its full capture metadata
-- ---------------------------------------------------------------------------
create table if not exists public.photos (
  id             uuid primary key default gen_random_uuid(),
  project_id     uuid references public.projects (id) on delete set null,
  title          text,
  description    text,
  image_url      text not null,
  image_path     text not null,
  thumbnail_url  text,
  thumbnail_path text,
  width          integer,
  height         integer,
  location       text,
  year           integer,
  camera         text,
  lens           text,
  aperture       text,
  shutter_speed  text,
  iso            text,
  focal_length   text,
  orientation    text not null default 'landscape' check (orientation in ('landscape', 'portrait', 'square')),
  display_order  integer not null default 0,
  featured       boolean not null default false,
  status         text not null default 'draft' check (status in ('draft', 'published')),
  created_at     timestamptz not null default now(),
  updated_at     timestamptz not null default now()
);

create index if not exists photos_project_idx       on public.photos (project_id);
create index if not exists photos_status_idx        on public.photos (status);
create index if not exists photos_featured_idx      on public.photos (featured);
create index if not exists photos_project_order_idx on public.photos (project_id, display_order);
create index if not exists photos_created_at_idx    on public.photos (created_at desc);

-- ---------------------------------------------------------------------------
-- about — exactly one row (singleton guard below)
-- ---------------------------------------------------------------------------
create table if not exists public.about (
  id                     uuid primary key default gen_random_uuid(),
  name                   text,
  headline               text,
  biography              text,
  philosophy             text,
  profile_image_url      text,
  profile_image_path     text,
  camera_setup           text,
  favorite_focal_lengths text,
  interests              text,
  email                  text,
  instagram_url          text,
  linkedin_url           text,
  singleton              boolean not null default true unique,
  updated_at             timestamptz not null default now(),
  constraint about_singleton_chk check (singleton = true)
);

-- ---------------------------------------------------------------------------
-- site_settings — exactly one row; drives homepage + intro + global contact
-- ---------------------------------------------------------------------------
create table if not exists public.site_settings (
  id                  uuid primary key default gen_random_uuid(),
  hero_photo_id        uuid references public.photos (id) on delete set null,
  hero_project_id      uuid references public.projects (id) on delete set null,
  hero_title           text not null default 'SAURABH',
  hero_title_line2      text not null default 'PHOTOGRAPHY',
  hero_subtitle         text not null default 'LIGHT. PEOPLE. PLACES. MOMENTS.',
  hero_description      text,
  show_hero_metadata    boolean not null default true,
  hero_metadata_override text,
  intro_enabled         boolean not null default true,
  intro_text_focusing   text not null default 'FOCUSING...',
  intro_text_enter      text not null default 'CLICK TO ENTER',
  intro_shutter_sound   boolean not null default false,
  contact_heading       text not null default 'LET''S MAKE SOMETHING WORTH REMEMBERING.',
  contact_email         text,
  instagram_url         text,
  linkedin_url          text,
  singleton             boolean not null default true unique,
  updated_at            timestamptz not null default now(),
  constraint site_settings_singleton_chk check (singleton = true)
);

-- ---------------------------------------------------------------------------
-- contact_messages — public may INSERT, only admins may read (see 0003_rls)
-- ---------------------------------------------------------------------------
create table if not exists public.contact_messages (
  id         uuid primary key default gen_random_uuid(),
  name       text not null check (char_length(name) between 1 and 200),
  email      text not null check (char_length(email) between 3 and 320),
  message    text not null check (char_length(message) between 1 and 5000),
  created_at timestamptz not null default now(),
  read       boolean not null default false,
  archived   boolean not null default false
);

create index if not exists contact_messages_created_idx on public.contact_messages (created_at desc);
create index if not exists contact_messages_read_idx    on public.contact_messages (read);


-- >>> supabase/migrations/0002_functions.sql

-- ============================================================================
-- 0002_functions — updated_at trigger, is_admin(), drag-reorder RPCs
-- ============================================================================

-- ---------------------------------------------------------------------------
-- keep updated_at honest
-- ---------------------------------------------------------------------------
create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists set_updated_at on public.categories;
create trigger set_updated_at before update on public.categories
  for each row execute function public.set_updated_at();

drop trigger if exists set_updated_at on public.projects;
create trigger set_updated_at before update on public.projects
  for each row execute function public.set_updated_at();

drop trigger if exists set_updated_at on public.photos;
create trigger set_updated_at before update on public.photos
  for each row execute function public.set_updated_at();

drop trigger if exists set_updated_at on public.about;
create trigger set_updated_at before update on public.about
  for each row execute function public.set_updated_at();

drop trigger if exists set_updated_at on public.site_settings;
create trigger set_updated_at before update on public.site_settings
  for each row execute function public.set_updated_at();

-- ---------------------------------------------------------------------------
-- is_admin() — the single source of truth for CMS write access.
-- SECURITY DEFINER so it can read admin_profiles past that table's RLS.
-- ---------------------------------------------------------------------------
create or replace function public.is_admin()
returns boolean
language sql
security definer
stable
set search_path = public
as $$
  select exists (
    select 1 from public.admin_profiles where user_id = auth.uid()
  );
$$;

grant execute on function public.is_admin() to anon, authenticated;

-- ---------------------------------------------------------------------------
-- reorder_projects(ids) / reorder_photos(ids)
-- display_order becomes the position of each id in the passed array.
-- One statement, admin-gated, used by the drag-and-drop lists.
-- ---------------------------------------------------------------------------
create or replace function public.reorder_projects(ids uuid[])
returns void
language plpgsql
security definer
set search_path = public
as $$
begin
  if not public.is_admin() then
    raise exception 'not authorized' using errcode = '42501';
  end if;

  update public.projects p
  set display_order = ord.position
  from (
    select unnest(ids) as id, generate_subscripts(ids, 1) as position
  ) ord
  where p.id = ord.id;
end;
$$;

create or replace function public.reorder_photos(ids uuid[])
returns void
language plpgsql
security definer
set search_path = public
as $$
begin
  if not public.is_admin() then
    raise exception 'not authorized' using errcode = '42501';
  end if;

  update public.photos p
  set display_order = ord.position
  from (
    select unnest(ids) as id, generate_subscripts(ids, 1) as position
  ) ord
  where p.id = ord.id;
end;
$$;

grant execute on function public.reorder_projects(uuid[]) to authenticated;
grant execute on function public.reorder_photos(uuid[]) to authenticated;


-- >>> supabase/migrations/0003_rls.sql

-- ============================================================================
-- 0003_rls — Row Level Security
--
--   public (anon)  : read published projects + published photos,
--                    read about + site_settings + categories,
--                    INSERT contact_messages (never read them)
--   admin          : full read/write on everything (via public.is_admin())
-- ============================================================================

alter table public.categories       enable row level security;
alter table public.admin_profiles   enable row level security;
alter table public.projects         enable row level security;
alter table public.photos           enable row level security;
alter table public.about            enable row level security;
alter table public.site_settings    enable row level security;
alter table public.contact_messages enable row level security;

-- explicit grants (RLS is still the gate; these just make intent obvious)
grant usage on schema public to anon, authenticated;
grant select on public.categories, public.projects, public.photos,
                 public.about, public.site_settings to anon, authenticated;
grant insert on public.contact_messages to anon, authenticated;
grant select, insert, update, delete on
  public.categories, public.projects, public.photos,
  public.about, public.site_settings, public.contact_messages to authenticated;
grant select on public.admin_profiles to authenticated;

-- ---------------------------------------------------------------------------
-- categories
-- ---------------------------------------------------------------------------
drop policy if exists "categories_read"  on public.categories;
drop policy if exists "categories_write" on public.categories;
create policy "categories_read" on public.categories
  for select using (true);
create policy "categories_write" on public.categories
  for all using (public.is_admin()) with check (public.is_admin());

-- ---------------------------------------------------------------------------
-- admin_profiles — a signed-in user may only see their own row
-- ---------------------------------------------------------------------------
drop policy if exists "admin_profiles_self_read" on public.admin_profiles;
create policy "admin_profiles_self_read" on public.admin_profiles
  for select using (user_id = auth.uid());

-- ---------------------------------------------------------------------------
-- projects
-- ---------------------------------------------------------------------------
drop policy if exists "projects_read_published" on public.projects;
drop policy if exists "projects_admin_all"      on public.projects;
create policy "projects_read_published" on public.projects
  for select using (status = 'published' or public.is_admin());
create policy "projects_admin_all" on public.projects
  for all using (public.is_admin()) with check (public.is_admin());

-- ---------------------------------------------------------------------------
-- photos — published, and only when their project is also published
-- ---------------------------------------------------------------------------
drop policy if exists "photos_read_published" on public.photos;
drop policy if exists "photos_admin_all"      on public.photos;
create policy "photos_read_published" on public.photos
  for select using (
    (
      status = 'published'
      and (
        project_id is null
        or exists (
          select 1 from public.projects pr
          where pr.id = photos.project_id and pr.status = 'published'
        )
      )
    )
    or public.is_admin()
  );
create policy "photos_admin_all" on public.photos
  for all using (public.is_admin()) with check (public.is_admin());

-- ---------------------------------------------------------------------------
-- about
-- ---------------------------------------------------------------------------
drop policy if exists "about_read"  on public.about;
drop policy if exists "about_write" on public.about;
create policy "about_read" on public.about
  for select using (true);
create policy "about_write" on public.about
  for all using (public.is_admin()) with check (public.is_admin());

-- ---------------------------------------------------------------------------
-- site_settings
-- ---------------------------------------------------------------------------
drop policy if exists "site_settings_read"  on public.site_settings;
drop policy if exists "site_settings_write" on public.site_settings;
create policy "site_settings_read" on public.site_settings
  for select using (true);
create policy "site_settings_write" on public.site_settings
  for all using (public.is_admin()) with check (public.is_admin());

-- ---------------------------------------------------------------------------
-- contact_messages — anyone may submit, only admins may see/manage
-- ---------------------------------------------------------------------------
drop policy if exists "contact_insert_public" on public.contact_messages;
drop policy if exists "contact_admin_select"  on public.contact_messages;
drop policy if exists "contact_admin_update"  on public.contact_messages;
drop policy if exists "contact_admin_delete"  on public.contact_messages;
create policy "contact_insert_public" on public.contact_messages
  for insert to anon, authenticated
  with check (
    char_length(name) between 1 and 200
    and char_length(email) between 3 and 320
    and char_length(message) between 1 and 5000
    and read = false
    and archived = false
  );
create policy "contact_admin_select" on public.contact_messages
  for select using (public.is_admin());
create policy "contact_admin_update" on public.contact_messages
  for update using (public.is_admin()) with check (public.is_admin());
create policy "contact_admin_delete" on public.contact_messages
  for delete using (public.is_admin());


-- >>> supabase/migrations/0004_storage.sql

-- ============================================================================
-- 0004_storage — one public bucket, admin-only writes
--
--   portfolio/
--     projects/covers/<projectId>/<file>
--     photos/<photoId>/original.<ext>
--     photos/<photoId>/thumb.webp
--     about/profile.<ext>
--
-- Public READ (the photographs are meant to be seen); every mutation is
-- gated on public.is_admin().
-- ============================================================================

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'portfolio',
  'portfolio',
  true,
  52428800, -- 50 MB
  array['image/jpeg', 'image/png', 'image/webp', 'image/avif', 'image/gif']
)
on conflict (id) do update
  set public = excluded.public,
      file_size_limit = excluded.file_size_limit,
      allowed_mime_types = excluded.allowed_mime_types;

drop policy if exists "portfolio_read"   on storage.objects;
drop policy if exists "portfolio_insert" on storage.objects;
drop policy if exists "portfolio_update" on storage.objects;
drop policy if exists "portfolio_delete" on storage.objects;

create policy "portfolio_read" on storage.objects
  for select using (bucket_id = 'portfolio');

create policy "portfolio_insert" on storage.objects
  for insert to authenticated
  with check (bucket_id = 'portfolio' and public.is_admin());

create policy "portfolio_update" on storage.objects
  for update to authenticated
  using (bucket_id = 'portfolio' and public.is_admin())
  with check (bucket_id = 'portfolio' and public.is_admin());

create policy "portfolio_delete" on storage.objects
  for delete to authenticated
  using (bucket_id = 'portfolio' and public.is_admin());

