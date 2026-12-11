-- Wish You Knew: notes written to someone get their own collection.
-- Run once in the SQL editor, after people-categories.sql.
-- The app posts every note that has a "To" name here, whatever page it was written on.

insert into public.moments (slug, title, prompt) values
  ('never-said', 'Never said out loud', 'What do you wish they knew?')
on conflict (slug) do nothing;

-- Move notes already addressed to someone out of the life-moment collections.
update public.notes
set moment_id = (select id from public.moments where slug = 'never-said')
where recipient is not null;
