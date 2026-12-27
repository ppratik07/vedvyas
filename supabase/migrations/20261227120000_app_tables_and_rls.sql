create table if not exists public.accounts (
  id text primary key,
  name text not null,
  email text not null constraint accounts_email_unique unique,
  password text not null,
  created_at timestamp not null default now()
);

create table if not exists public.user_progress (
  id text primary key,
  account_id text not null
    constraint user_progress_account_id_unique unique
    constraint user_progress_account_id_accounts_id_fk references public.accounts (id) on delete cascade,
  verses_read integer not null default 0,
  streak_days integer not null default 0,
  last_read_date text not null default '',
  streak_history jsonb not null default '[]'::jsonb,
  milestones integer not null default 0,
  bookmarks jsonb not null default '[]'::jsonb,
  journal jsonb not null default '[]'::jsonb,
  scripture_progress jsonb not null default '{}'::jsonb,
  current_reading_path text not null default 'bhagavad-gita',
  reading_path_index integer not null default 0,
  updated_at timestamp not null default now()
);

create table if not exists public.rate_limits (
  key text primary key,
  count integer not null,
  reset_at timestamptz not null
);

-- No policies: the Data API gets no access. The app connects as the table owner.
alter table public.accounts enable row level security;
alter table public.user_progress enable row level security;
alter table public.rate_limits enable row level security;
