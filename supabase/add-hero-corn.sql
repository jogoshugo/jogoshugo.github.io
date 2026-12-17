-- Captain Cluck: remember which hero was used and how much corn was picked up, for the Top 10.
-- Run once in Supabase: dashboard > SQL Editor > New query > paste all of this > Run.
-- Safe to run again. Other games simply leave these columns empty.
alter table public.scores add column if not exists hero text check (hero ~ '^[a-z0-9-]{1,20}$');
alter table public.scores add column if not exists corn integer check (corn >= 0 and corn < 100000);
notify pgrst, 'reload schema';
