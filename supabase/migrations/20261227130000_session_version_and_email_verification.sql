alter table public.accounts add column if not exists session_version integer not null default 0;
alter table public.accounts add column if not exists email_verified_at timestamptz;
