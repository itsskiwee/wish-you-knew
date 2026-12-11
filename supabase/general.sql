-- Wish You Knew: a catch-all collection for experiences that don't fit a specific life moment.
-- It is the home page (/). Run once in the SQL editor.

insert into public.moments (slug, title, prompt) values
  ('general', 'General', 'What’s something you wish you’d known sooner?')
on conflict (slug) do nothing;

-- List it first under Experiences, since it's the home page.
update public.moments set created_at = (select min(created_at) - interval '1 second' from public.moments)
where slug = 'general' and created_at > (select min(created_at) from public.moments where slug <> 'general');
