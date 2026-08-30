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
