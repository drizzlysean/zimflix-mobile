-- Zimflix shared storage buckets + policies (apply AFTER platform_core, in staging first)
-- Companion to docs/SUPABASE_INTEGRATION_PLAN.md Phase 5. Additive only; does not touch
-- waitlist_signups or any platform_core table. Run in the SQL Editor; verify in staging.

insert into storage.buckets (id, name, public)
values
  ('posters',          'posters',          true),
  ('avatars',          'avatars',          true),
  ('course-materials', 'course-materials', true),
  ('videos-private',   'videos-private',   false),
  ('audio-private',    'audio-private',    false),
  ('creator-uploads',  'creator-uploads',  false)
on conflict (id) do nothing;

-- Public-read buckets: poster/avatar/course artwork is world-readable by design.
do $$ begin
  create policy "posters_public_read" on storage.objects
    for select to anon, authenticated using (bucket_id = 'posters');
exception when duplicate_object then null; end $$;

do $$ begin
  create policy "avatars_public_read" on storage.objects
    for select to anon, authenticated using (bucket_id = 'avatars');
exception when duplicate_object then null; end $$;

do $$ begin
  create policy "course_materials_public_read" on storage.objects
    for select to anon, authenticated using (bucket_id = 'course-materials');
exception when duplicate_object then null; end $$;

-- Avatars: owners manage only their own folder (<uid>/...). Path convention enforced
-- client-side + by these folder-scoped policies (split_part(name,'/',1) = uid).
do $$ begin
  create policy "avatars_owner_insert" on storage.objects
    for insert to authenticated with check (
      bucket_id = 'avatars' and (storage.foldername(name))[1] = (select auth.uid())::text
    );
exception when duplicate_object then null; end $$;

do $$ begin
  create policy "avatars_owner_update" on storage.objects
    for update to authenticated using (
      bucket_id = 'avatars' and (storage.foldername(name))[1] = (select auth.uid())::text
    ) with check (
      bucket_id = 'avatars' and (storage.foldername(name))[1] = (select auth.uid())::text
    );
exception when duplicate_object then null; end $$;

do $$ begin
  create policy "avatars_owner_delete" on storage.objects
    for delete to authenticated using (
      bucket_id = 'avatars' and (storage.foldername(name))[1] = (select auth.uid())::text
    );
exception when duplicate_object then null; end $$;

-- Creator staging: authenticated uploaders write only under their own uid folder;
-- reads stay private (admin/service-role promotes to published assets later).
do $$ begin
  create policy "creator_uploads_owner_insert" on storage.objects
    for insert to authenticated with check (
      bucket_id = 'creator-uploads' and (storage.foldername(name))[1] = (select auth.uid())::text
    );
exception when duplicate_object then null; end $$;

do $$ begin
  create policy "creator_uploads_owner_read" on storage.objects
    for select to authenticated using (
      bucket_id = 'creator-uploads' and (storage.foldername(name))[1] = (select auth.uid())::text
    );
exception when duplicate_object then null; end $$;

do $$ begin
  create policy "creator_uploads_owner_update" on storage.objects
    for update to authenticated using (
      bucket_id = 'creator-uploads' and (storage.foldername(name))[1] = (select auth.uid())::text
    ) with check (
      bucket_id = 'creator-uploads' and (storage.foldername(name))[1] = (select auth.uid())::text
    );
exception when duplicate_object then null; end $$;

do $$ begin
  create policy "creator_uploads_owner_delete" on storage.objects
    for delete to authenticated using (
      bucket_id = 'creator-uploads' and (storage.foldername(name))[1] = (select auth.uid())::text
    );
exception when duplicate_object then null; end $$;

-- Private media: no anon/authenticated client policies. Access only via signed URLs
-- minted server-side after rights checks (no policies = deny for API roles).
