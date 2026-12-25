-- Records security rules that exist on the live project but were never
-- written to a migration (they were made in the dashboard), so a rebuilt
-- project gets them too. Every statement matches what is live on
-- 2026-12-25; running this against the live project changes nothing.
--
-- Checked live: cloud_conversations, cloud_messages, cloud_items and
-- user_profiles all have row level security on, four "own rows only"
-- policies each (authenticated users), and no access for anonymous
-- visitors. The character-media bucket is private and each user can only
-- reach their own folder.

alter table if exists public.cloud_conversations enable row level security;
alter table if exists public.cloud_messages enable row level security;
alter table if exists public.cloud_items enable row level security;
alter table if exists public.user_profiles enable row level security;

-- Characters (cloud_items): each user reads and writes only their own.
drop policy if exists "cloud_items_select_own" on public.cloud_items;
create policy "cloud_items_select_own" on public.cloud_items
for select to authenticated
using ((select auth.uid()) = user_id);

drop policy if exists "cloud_items_insert_own" on public.cloud_items;
create policy "cloud_items_insert_own" on public.cloud_items
for insert to authenticated
with check ((select auth.uid()) = user_id);

drop policy if exists "cloud_items_update_own" on public.cloud_items;
create policy "cloud_items_update_own" on public.cloud_items
for update to authenticated
using ((select auth.uid()) = user_id)
with check ((select auth.uid()) = user_id);

drop policy if exists "cloud_items_delete_own" on public.cloud_items;
create policy "cloud_items_delete_own" on public.cloud_items
for delete to authenticated
using ((select auth.uid()) = user_id);

-- Character pictures and videos (private bucket, one folder per user).
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'character-media', 'character-media', false, 31457280,
  array['image/jpeg', 'image/png', 'image/webp', 'image/gif', 'video/mp4', 'video/webm', 'video/quicktime']
)
on conflict (id) do nothing;

drop policy if exists "chati_media_select_own" on storage.objects;
create policy "chati_media_select_own" on storage.objects
for select to authenticated
using (bucket_id = 'character-media' and (storage.foldername(name))[1] = (select auth.uid())::text);

drop policy if exists "chati_media_insert_own" on storage.objects;
create policy "chati_media_insert_own" on storage.objects
for insert to authenticated
with check (bucket_id = 'character-media' and (storage.foldername(name))[1] = (select auth.uid())::text);

drop policy if exists "chati_media_update_own" on storage.objects;
create policy "chati_media_update_own" on storage.objects
for update to authenticated
using (bucket_id = 'character-media' and owner_id = (select auth.uid())::text)
with check (bucket_id = 'character-media' and (storage.foldername(name))[1] = (select auth.uid())::text);

drop policy if exists "chati_media_delete_own" on storage.objects;
create policy "chati_media_delete_own" on storage.objects
for delete to authenticated
using (bucket_id = 'character-media' and owner_id = (select auth.uid())::text);
