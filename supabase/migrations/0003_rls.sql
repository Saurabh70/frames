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
