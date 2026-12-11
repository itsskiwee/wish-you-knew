-- Wish You Knew: notes for someone. Run once in Supabase dashboard > SQL Editor, after anonymous-notes.sql.
-- No accounts. Anyone can leave a note, optionally addressed to someone by name ("To Sam").
-- Anyone can look up the notes left for a name. Names are a label, not a login, so they aren't private.

-- Who the note is for. Optional, so notes for anyone still work.
alter table public.notes
  add column if not exists recipient text
  check (recipient is null or char_length(btrim(recipient)) between 1 and 40);

-- Lookup key: trimmed, lower-case, single spaces. "  sam  Lee" and "Sam lee" match.
-- The app normalizes names the same way before searching.
alter table public.notes
  add column if not exists recipient_key text
  generated always as (lower(regexp_replace(btrim(recipient), '\s+', ' ', 'g'))) stored;

create index if not exists notes_recipient_idx on public.notes (recipient_key, created_at desc)
  where recipient_key is not null;

-- Browsers may now write the recipient too.
grant insert (moment_id, body, category, recipient) on public.notes to anon, authenticated;

-- Accounts are gone from the app, so nobody deletes notes from the browser any more.
-- Hide a note by setting status = 'hidden' in the Table Editor.
drop policy if exists "delete own note" on public.notes;
revoke delete on public.notes from authenticated;
