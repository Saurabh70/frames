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
