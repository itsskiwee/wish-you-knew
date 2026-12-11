-- Wish You Knew: a catch-all collection for experiences that don't fit a specific life moment.
-- It is the home page (/). Run once in the SQL editor.

insert into public.moments (slug, title, prompt) values
  ('general', 'General', 'What do you wish you’d known, or wish they knew?')
on conflict (slug) do update set prompt = excluded.prompt;

-- List it first under Experiences, since it's the home page.
update public.moments set created_at = (select min(created_at) - interval '1 second' from public.moments)
where slug = 'general' and created_at > (select min(created_at) from public.moments where slug <> 'general');
