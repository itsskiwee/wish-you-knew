-- Wish You Knew: a catch-all collection for experiences that don't fit a specific life moment.
-- Run once in the SQL editor.

insert into public.moments (slug, title, prompt) values
  ('general', 'General', 'What’s something you wish you’d known sooner?')
on conflict (slug) do nothing;
