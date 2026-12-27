alter table public.user_progress add column if not exists read_verses jsonb not null default '{}'::jsonb;
alter table public.user_progress add column if not exists best_streak integer not null default 0;
