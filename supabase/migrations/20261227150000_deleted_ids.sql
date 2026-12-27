alter table public.user_progress add column if not exists deleted_ids jsonb not null default '[]'::jsonb;
