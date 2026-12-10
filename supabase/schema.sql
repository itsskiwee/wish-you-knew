-- Wish You Knew: run once in Supabase dashboard > SQL Editor.

-- Moments: a life moment people leave notes about.
create table if not exists public.moments (
  id         uuid primary key default gen_random_uuid(),
  slug       text not null unique,
  title      text not null,
  prompt     text not null,
  is_active  boolean not null default true,
  created_at timestamptz not null default now()
);

-- Notes: one short, anonymous first-person note for a moment.
create table if not exists public.notes (
  id         uuid primary key default gen_random_uuid(),
  moment_id  uuid not null references public.moments(id) on delete cascade,
  body       text not null check (char_length(btrim(body)) between 10 and 400),
  category   text check (category in ('Preparation', 'Teamwork', 'Building', 'Pitching', 'Mindset')),
  status     text not null default 'published' check (status in ('published', 'hidden')),
  created_at timestamptz not null default now()
);

create index if not exists notes_moment_created_idx on public.notes (moment_id, created_at desc);

-- Row level security: public can read active moments and published notes,
-- and can add a note to an active moment. Nothing else.
alter table public.moments enable row level security;
alter table public.notes   enable row level security;

drop policy if exists "read active moments" on public.moments;
create policy "read active moments" on public.moments
  for select to anon, authenticated using (is_active);

drop policy if exists "read published notes" on public.notes;
create policy "read published notes" on public.notes
  for select to anon, authenticated using (status = 'published');

drop policy if exists "add note to active moment" on public.notes;
create policy "add note to active moment" on public.notes
  for insert to anon, authenticated
  with check (
    status = 'published'
    and exists (select 1 from public.moments m where m.id = moment_id and m.is_active)
  );

-- Column-level grants: browsers may only read, and only write body/category/moment.
revoke all on public.moments from anon, authenticated;
revoke all on public.notes   from anon, authenticated;
grant select on public.moments to anon, authenticated;
grant select on public.notes   to anon, authenticated;
grant insert (moment_id, body, category) on public.notes to anon, authenticated;

-- Realtime: broadcast new notes to subscribed browsers (RLS still applies).
do $$
begin
  if not exists (
    select 1 from pg_publication_tables
    where pubname = 'supabase_realtime' and schemaname = 'public' and tablename = 'notes'
  ) then
    alter publication supabase_realtime add table public.notes;
  end if;
end $$;

-- The event collection. No seeded notes: every note must be real.
insert into public.moments (slug, title, prompt)
values (
  'first-hackathon',
  'Before your first hackathon',
  'What do you wish you''d known before your first hackathon?'
)
on conflict (slug) do nothing;
