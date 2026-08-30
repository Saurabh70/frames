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
