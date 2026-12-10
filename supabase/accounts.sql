-- Wish You Knew: accounts. Run once in Supabase dashboard > SQL Editor, after schema.sql.
-- Reading stays public. Writing a note needs a signed-in account, and you can delete your own notes.
-- Notes are still shown without any name or email.

-- Who wrote each note. Filled in by the database from the signed-in session; browsers can't set it.
alter table public.notes
  add column if not exists user_id uuid default auth.uid() references auth.users(id) on delete cascade;

create index if not exists notes_user_idx on public.notes (user_id);

-- Only signed-in people can add a note, and only as themselves.
drop policy if exists "add note to active moment" on public.notes;
create policy "add note to active moment" on public.notes
  for insert to authenticated
  with check (
    status = 'published'
    and user_id = auth.uid()
    and exists (select 1 from public.moments m where m.id = moment_id and m.is_active)
  );

-- You can delete your own notes, nobody else's.
drop policy if exists "delete own note" on public.notes;
create policy "delete own note" on public.notes
  for delete to authenticated
  using (user_id = auth.uid());

-- Column grants: anonymous visitors can only read; signed-in people can also write and delete.
revoke insert on public.notes from anon, authenticated;
grant insert (moment_id, body, category) on public.notes to authenticated;
grant delete on public.notes to authenticated;
