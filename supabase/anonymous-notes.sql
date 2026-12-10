-- Wish You Knew: accounts become optional. Run once in Supabase dashboard > SQL Editor, after accounts.sql.
-- Anyone can leave a note. Signed-in people get their note linked to their account so they can delete it later.
-- Notes left without an account have no user_id, so nobody can delete them.

drop policy if exists "add note to active moment" on public.notes;
create policy "add note to active moment" on public.notes
  for insert to anon, authenticated
  with check (
    status = 'published'
    -- user_id comes from the column default (auth.uid()), so it's null when signed out
    -- and always the writer's own id when signed in. Browsers can't set it.
    and user_id is not distinct from auth.uid()
    and exists (select 1 from public.moments m where m.id = moment_id and m.is_active)
  );

grant insert (moment_id, body, category) on public.notes to anon, authenticated;
