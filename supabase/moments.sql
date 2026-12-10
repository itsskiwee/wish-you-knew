-- Wish You Knew: more moments. Run once in Supabase dashboard > SQL Editor, after schema.sql.
-- Basic human experiences almost everyone goes through. Each one gets its own page at /m/<slug>.
-- No seeded notes: every note must still be real.

insert into public.moments (slug, title, prompt) values
  ('first-job',       'Before your first job',             'What do you wish you''d known before your first job?'),
  ('moving-out',      'Before moving out',                 'What do you wish you''d known before you moved out of home?'),
  ('first-year-uni',  'Before your first year of college', 'What do you wish you''d known before your first year of college?'),
  ('living-alone',    'Before living alone',               'What do you wish you''d known before you lived on your own?'),
  ('new-city',        'Before moving to a new city',       'What do you wish you''d known before you moved somewhere you knew no one?'),
  ('first-breakup',   'Before your first breakup',         'What do you wish you''d known before your first breakup?'),
  ('losing-someone',  'Before losing someone you love',    'What do you wish you''d known before you lost someone close to you?'),
  ('becoming-parent', 'Before becoming a parent',          'What do you wish you''d known before you became a parent?'),
  ('quitting-job',    'Before quitting a job',             'What do you wish you''d known before you quit a job?'),
  ('getting-married', 'Before getting married',            'What do you wish you''d known before you got married?')
on conflict (slug) do nothing;
