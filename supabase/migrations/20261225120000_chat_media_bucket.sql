-- Private bucket for the media the app sends to the server: voice notes and
-- videos attached in a chat, and voice-clone samples. The browser uploads to
-- "<user id>/<file>" and sends the server a short-lived signed URL, so the
-- JSON body no longer carries megabytes of base64.
--
-- Each signed-in user can only touch files in their own folder. Nobody can
-- list or read another user's uploads, and the bucket is not public.

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'chat-media',
  'chat-media',
  false,
  31457280, -- 30 MB (the app allows videos up to 25 MB)
  array[
    'audio/webm', 'audio/ogg', 'audio/mpeg', 'audio/mp4', 'audio/x-m4a',
    'audio/wav', 'audio/x-wav', 'audio/aac',
    'video/mp4', 'video/webm', 'video/quicktime'
  ]
)
on conflict (id) do update
set public = excluded.public,
    file_size_limit = excluded.file_size_limit,
    allowed_mime_types = excluded.allowed_mime_types;

drop policy if exists "chat_media_insert_own" on storage.objects;
create policy "chat_media_insert_own"
on storage.objects for insert to authenticated
with check (
  bucket_id = 'chat-media'
  and (storage.foldername(name))[1] = (select auth.uid())::text
);

drop policy if exists "chat_media_select_own" on storage.objects;
create policy "chat_media_select_own"
on storage.objects for select to authenticated
using (
  bucket_id = 'chat-media'
  and (storage.foldername(name))[1] = (select auth.uid())::text
);

drop policy if exists "chat_media_delete_own" on storage.objects;
create policy "chat_media_delete_own"
on storage.objects for delete to authenticated
using (
  bucket_id = 'chat-media'
  and (storage.foldername(name))[1] = (select auth.uid())::text
);
