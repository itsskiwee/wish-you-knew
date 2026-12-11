-- Wish You Knew: categories are about who the note is for, not hackathon topics.
-- Run once in Supabase dashboard > SQL Editor, after recipients.sql.
-- Any note still on an old topic category becomes uncategorised ("Someone" in the app).

alter table public.notes drop constraint if exists notes_category_check;
update public.notes set category = null
  where category not in ('Crush', 'Friend', 'Family', 'Ex', 'Stranger');
alter table public.notes add constraint notes_category_check
  check (category in ('Crush', 'Friend', 'Family', 'Ex', 'Stranger'));
