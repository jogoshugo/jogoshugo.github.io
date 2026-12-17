-- Shared Top 10 scores for every game on the site.
-- Run once in Supabase: dashboard > SQL Editor > New query > paste all of this > Run.

create table if not exists public.scores (
  id         bigint generated always as identity primary key,
  game_id   text        not null check (game_id ~ '^[a-z0-9-]{1,60}$'),
  name       text        not null check (char_length(btrim(name)) between 1 and 14),
  score      integer     not null check (score > 0 and score < 1000000000),
  created_at timestamptz not null default now()
);

create index if not exists scores_game_score on public.scores (game_id, score desc);

-- Visitors may read every score and add new ones, but never change or delete them.
alter table public.scores enable row level security;

drop policy if exists "anyone can read scores" on public.scores;
create policy "anyone can read scores" on public.scores
  for select to anon, authenticated using (true);

drop policy if exists "anyone can add a score" on public.scores;
create policy "anyone can add a score" on public.scores
  for insert to anon, authenticated with check (true);

grant select, insert on public.scores to anon, authenticated;

-- Simple flood guard: at most 20 new scores per minute across the whole site.
create or replace function public.scores_rate_limit() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  if (select count(*) from public.scores where created_at > now() - interval '1 minute') >= 20 then
    raise exception 'too many scores, try again in a minute';
  end if;
  new.created_at := now();
  return new;
end $$;

drop trigger if exists scores_rate_limit on public.scores;
create trigger scores_rate_limit before insert on public.scores
  for each row execute function public.scores_rate_limit();

-- Captain Cluck extras (hero + corn), also in add-hero-corn.sql
alter table public.scores add column if not exists hero text check (hero ~ '^[a-z0-9-]{1,20}$');
alter table public.scores add column if not exists corn integer check (corn >= 0 and corn < 100000);
notify pgrst, 'reload schema';
