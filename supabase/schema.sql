-- HerBloom PostgreSQL & Supabase Row Level Security Schema
-- Run this SQL in your Supabase project's SQL Editor to enable private cloud sync.

create extension if not exists "pgcrypto";

-- 1. Profiles
create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  preferred_name text not null default '',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- 2. Cycle Settings
create table if not exists public.cycle_settings (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null unique references auth.users(id) on delete cascade,
  week_starts_on text not null default 'sunday' check (week_starts_on in ('sunday', 'monday')),
  show_estimates boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- 3. Period Records
create table if not exists public.period_records (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  start_date date not null,
  end_date date,
  flow_intensity text not null default 'medium' check (flow_intensity in ('light', 'medium', 'heavy', 'very_heavy')),
  spotting boolean not null default false,
  notes text not null default '',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint period_end_after_start check (end_date is null or end_date >= start_date)
);

-- 4. Daily Moods
create table if not exists public.daily_moods (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  log_date date not null,
  moods text[] not null default '{}',
  energy_level smallint check (energy_level between 1 and 5),
  sleep_quality text check (sleep_quality in ('restful', 'okay', 'light', 'restless')),
  note text not null default '',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (user_id, log_date)
);

-- 5. Symptom & Daily Flow Records
create table if not exists public.symptom_records (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  log_date date not null,
  daily_flow text not null default 'none' check (daily_flow in ('none', 'spotting', 'light', 'medium', 'heavy')),
  symptoms jsonb not null default '[]',
  note text not null default '',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (user_id, log_date)
);

-- 6. Private Journal Entries
create table if not exists public.journal_entries (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  entry_date date not null,
  title text not null default '',
  content text not null,
  mood text,
  prompt_used text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- 7. Favorite Music
create table if not exists public.favorite_music (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  track_id text not null,
  created_at timestamptz not null default now(),
  unique (user_id, track_id)
);

-- 8. Favorite Affirmations
create table if not exists public.favorite_affirmations (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  affirmation_id text not null,
  created_at timestamptz not null default now(),
  unique (user_id, affirmation_id)
);

-- 9. Self Care Activities
create table if not exists public.self_care_activities (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  label text not null,
  completed_today boolean not null default false,
  last_completed_date date,
  is_custom boolean not null default false,
  created_at timestamptz not null default now()
);

-- 10. Personal Messages (Little Surprises)
create table if not exists public.personal_messages (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  text text not null,
  is_favorite boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- 11. User Preferences
create table if not exists public.user_preferences (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null unique references auth.users(id) on delete cascade,
  preferred_name text not null default '',
  greeting_enabled boolean not null default true,
  custom_greeting text not null default 'Hello, beautiful.',
  theme_accent text not null default 'blush' check (theme_accent in ('blush', 'lavender', 'sage', 'peach')),
  enable_mood_tracking boolean not null default true,
  enable_symptom_tracking boolean not null default true,
  gentle_reminders boolean not null default false,
  reduced_motion_override boolean not null default false,
  updated_at timestamptz not null default now()
);

-- Enable Strict Row Level Security on every user-owned table
alter table public.profiles enable row level security;
alter table public.cycle_settings enable row level security;
alter table public.period_records enable row level security;
alter table public.daily_moods enable row level security;
alter table public.symptom_records enable row level security;
alter table public.journal_entries enable row level security;
alter table public.favorite_music enable row level security;
alter table public.favorite_affirmations enable row level security;
alter table public.self_care_activities enable row level security;
alter table public.personal_messages enable row level security;
alter table public.user_preferences enable row level security;

-- Ownership Policies: users can only access their own records
create policy "Users manage own profile" on public.profiles
  for all using (auth.uid() = id) with check (auth.uid() = id);

create policy "Users manage own cycle settings" on public.cycle_settings
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

create policy "Users manage own period records" on public.period_records
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

create policy "Users manage own daily moods" on public.daily_moods
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

create policy "Users manage own symptom records" on public.symptom_records
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

create policy "Users manage own journal entries" on public.journal_entries
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

create policy "Users manage own favorite music" on public.favorite_music
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

create policy "Users manage own favorite affirmations" on public.favorite_affirmations
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

create policy "Users manage own self care activities" on public.self_care_activities
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

create policy "Users manage own personal messages" on public.personal_messages
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

create policy "Users manage own user preferences" on public.user_preferences
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);
