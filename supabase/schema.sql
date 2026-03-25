-- ============================================================
-- Golf Charity Subscription Platform — Supabase Schema
-- Run this in your Supabase SQL Editor (supabase.com)
-- ============================================================

-- Enable UUID extension
create extension if not exists "uuid-ossp";

-- ============================================================
-- PROFILES (extends Supabase auth.users)
-- ============================================================
create table public.profiles (
  id uuid references auth.users(id) on delete cascade primary key,
  full_name text,
  email text unique not null,
  avatar_url text,
  role text not null default 'subscriber' check (role in ('subscriber', 'admin')),
  handicap integer,
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);

-- ============================================================
-- SUBSCRIPTIONS
-- ============================================================
create table public.subscriptions (
  id uuid default uuid_generate_v4() primary key,
  user_id uuid references public.profiles(id) on delete cascade not null,
  stripe_customer_id text unique,
  stripe_subscription_id text unique,
  plan text not null check (plan in ('monthly', 'yearly')),
  status text not null default 'inactive' check (status in ('active', 'inactive', 'cancelled', 'lapsed', 'past_due')),
  amount_pence integer not null,           -- subscription amount in pence/cents
  charity_percentage integer not null default 10 check (charity_percentage >= 10 and charity_percentage <= 100),
  current_period_start timestamptz,
  current_period_end timestamptz,
  cancelled_at timestamptz,
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);

-- ============================================================
-- CHARITIES
-- ============================================================
create table public.charities (
  id uuid default uuid_generate_v4() primary key,
  name text not null,
  slug text unique not null,
  description text,
  long_description text,
  image_url text,
  website_url text,
  category text,
  is_featured boolean default false,
  is_active boolean default true,
  total_raised integer default 0,         -- in pence
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);

-- ============================================================
-- CHARITY EVENTS
-- ============================================================
create table public.charity_events (
  id uuid default uuid_generate_v4() primary key,
  charity_id uuid references public.charities(id) on delete cascade not null,
  title text not null,
  description text,
  event_date date not null,
  location text,
  created_at timestamptz default now()
);

-- ============================================================
-- USER CHARITY SELECTIONS
-- ============================================================
create table public.user_charities (
  id uuid default uuid_generate_v4() primary key,
  user_id uuid references public.profiles(id) on delete cascade not null unique,
  charity_id uuid references public.charities(id) on delete set null,
  contribution_percentage integer not null default 10 check (contribution_percentage >= 10),
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);

-- ============================================================
-- GOLF SCORES (rolling 5-score system)
-- ============================================================
create table public.golf_scores (
  id uuid default uuid_generate_v4() primary key,
  user_id uuid references public.profiles(id) on delete cascade not null,
  score integer not null check (score >= 1 and score <= 45),
  played_date date not null,
  course_name text,
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);

-- Index for fast user score lookups
create index idx_golf_scores_user_date on public.golf_scores(user_id, played_date desc);

-- ============================================================
-- DRAWS
-- ============================================================
create table public.draws (
  id uuid default uuid_generate_v4() primary key,
  draw_month date not null,               -- first day of the draw month
  status text not null default 'pending' check (status in ('pending', 'simulated', 'published')),
  draw_type text not null default 'random' check (draw_type in ('random', 'algorithmic')),
  winning_numbers integer[] not null,     -- array of 5 numbers
  total_pool_pence integer default 0,
  jackpot_pool_pence integer default 0,   -- 40% — rolls over if no winner
  match4_pool_pence integer default 0,    -- 35%
  match3_pool_pence integer default 0,    -- 25%
  jackpot_rollover_pence integer default 0, -- accumulated rollover
  active_subscribers integer default 0,
  simulation_data jsonb,
  published_at timestamptz,
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);

-- ============================================================
-- DRAW ENTRIES (snapshot of user scores at draw time)
-- ============================================================
create table public.draw_entries (
  id uuid default uuid_generate_v4() primary key,
  draw_id uuid references public.draws(id) on delete cascade not null,
  user_id uuid references public.profiles(id) on delete cascade not null,
  scores integer[] not null,              -- snapshot of user's 5 scores
  match_count integer default 0,
  is_winner boolean default false,
  created_at timestamptz default now(),
  unique(draw_id, user_id)
);

-- ============================================================
-- WINNERS
-- ============================================================
create table public.winners (
  id uuid default uuid_generate_v4() primary key,
  draw_id uuid references public.draws(id) on delete cascade not null,
  user_id uuid references public.profiles(id) on delete cascade not null,
  match_type text not null check (match_type in ('match5', 'match4', 'match3')),
  prize_amount_pence integer not null,
  verification_status text not null default 'pending' check (verification_status in ('pending', 'submitted', 'approved', 'rejected')),
  proof_url text,
  proof_submitted_at timestamptz,
  payment_status text not null default 'pending' check (payment_status in ('pending', 'paid')),
  paid_at timestamptz,
  admin_notes text,
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);

-- ============================================================
-- CHARITY CONTRIBUTIONS (audit log)
-- ============================================================
create table public.charity_contributions (
  id uuid default uuid_generate_v4() primary key,
  user_id uuid references public.profiles(id) on delete cascade not null,
  charity_id uuid references public.charities(id) on delete set null,
  subscription_id uuid references public.subscriptions(id) on delete set null,
  amount_pence integer not null,
  contribution_date timestamptz default now()
);

-- ============================================================
-- ROW LEVEL SECURITY
-- ============================================================
alter table public.profiles enable row level security;
alter table public.subscriptions enable row level security;
alter table public.charities enable row level security;
alter table public.charity_events enable row level security;
alter table public.user_charities enable row level security;
alter table public.golf_scores enable row level security;
alter table public.draws enable row level security;
alter table public.draw_entries enable row level security;
alter table public.winners enable row level security;
alter table public.charity_contributions enable row level security;

-- Profiles: users see own, admins see all
create policy "Users can view own profile" on public.profiles for select using (auth.uid() = id);
create policy "Users can update own profile" on public.profiles for update using (auth.uid() = id);
create policy "Admins can view all profiles" on public.profiles for select using (
  exists (select 1 from public.profiles where id = auth.uid() and role = 'admin')
);

-- Subscriptions: users see own
create policy "Users can view own subscription" on public.subscriptions for select using (auth.uid() = user_id);
create policy "Admins can manage subscriptions" on public.subscriptions for all using (
  exists (select 1 from public.profiles where id = auth.uid() and role = 'admin')
);

-- Charities: public read, admin write
create policy "Anyone can view active charities" on public.charities for select using (is_active = true);
create policy "Admins can manage charities" on public.charities for all using (
  exists (select 1 from public.profiles where id = auth.uid() and role = 'admin')
);

-- Charity events: public read
create policy "Anyone can view charity events" on public.charity_events for select using (true);
create policy "Admins can manage charity events" on public.charity_events for all using (
  exists (select 1 from public.profiles where id = auth.uid() and role = 'admin')
);

-- User charities: own only
create policy "Users can manage own charity selection" on public.user_charities for all using (auth.uid() = user_id);

-- Golf scores: own only, admins all
create policy "Users can manage own scores" on public.golf_scores for all using (auth.uid() = user_id);
create policy "Admins can manage all scores" on public.golf_scores for all using (
  exists (select 1 from public.profiles where id = auth.uid() and role = 'admin')
);

-- Draws: public read published, admin all
create policy "Anyone can view published draws" on public.draws for select using (status = 'published');
create policy "Admins can manage draws" on public.draws for all using (
  exists (select 1 from public.profiles where id = auth.uid() and role = 'admin')
);

-- Draw entries: own only
create policy "Users can view own draw entries" on public.draw_entries for select using (auth.uid() = user_id);
create policy "Admins can manage draw entries" on public.draw_entries for all using (
  exists (select 1 from public.profiles where id = auth.uid() and role = 'admin')
);

-- Winners: own only, admins all
create policy "Users can view own winnings" on public.winners for select using (auth.uid() = user_id);
create policy "Users can submit proof" on public.winners for update using (auth.uid() = user_id);
create policy "Admins can manage winners" on public.winners for all using (
  exists (select 1 from public.profiles where id = auth.uid() and role = 'admin')
);

-- Charity contributions: own only
create policy "Users can view own contributions" on public.charity_contributions for select using (auth.uid() = user_id);
create policy "Admins can view all contributions" on public.charity_contributions for select using (
  exists (select 1 from public.profiles where id = auth.uid() and role = 'admin')
);

-- ============================================================
-- FUNCTIONS & TRIGGERS
-- ============================================================

-- Auto-create profile on signup
create or replace function public.handle_new_user()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  insert into public.profiles (id, email, full_name)
  values (new.id, new.email, new.raw_user_meta_data->>'full_name');
  return new;
end;
$$;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure public.handle_new_user();

-- Enforce rolling 5-score limit per user
create or replace function public.enforce_score_limit()
returns trigger language plpgsql as $$
declare
  score_count integer;
  oldest_id uuid;
begin
  select count(*) into score_count from public.golf_scores where user_id = new.user_id;
  if score_count >= 5 then
    select id into oldest_id from public.golf_scores
    where user_id = new.user_id
    order by played_date asc, created_at asc
    limit 1;
    delete from public.golf_scores where id = oldest_id;
  end if;
  return new;
end;
$$;

create trigger enforce_rolling_scores
  before insert on public.golf_scores
  for each row execute procedure public.enforce_score_limit();

-- ============================================================
-- SEED DATA — Sample Charities
-- ============================================================
insert into public.charities (name, slug, description, long_description, category, is_featured, image_url) values
('Golf Foundation', 'golf-foundation', 'Helping young people access golf and develop life skills through sport.', 'The Golf Foundation is the leading charity in Great Britain and Ireland dedicated to helping young people access golf. We believe golf can transform lives by building confidence, resilience, and social skills.', 'Youth Sport', true, 'https://images.unsplash.com/photo-1535131749006-b7f58c99034b?w=800'),
('Macmillan Cancer Support', 'macmillan-cancer-support', 'Supporting people living with cancer through expert care and advice.', 'Macmillan Cancer Support provides medical, emotional, practical and financial support to people living with cancer and their families. We are there from the moment of diagnosis.', 'Health', true, 'https://images.unsplash.com/photo-1576091160550-2173dba999ef?w=800'),
('Help for Heroes', 'help-for-heroes', 'Supporting wounded, injured and sick veterans and their families.', 'Help for Heroes supports those who have served in the British Armed Forces and their families. We provide physical, psychological and social support to help them live well after service.', 'Veterans', false, 'https://images.unsplash.com/photo-1569025690938-a00729c9e1f9?w=800'),
('WWF', 'wwf', 'Protecting nature and reducing the most pressing threats to the diversity of life on Earth.', 'WWF is one of the world''s largest and most respected independent conservation organisations. Our mission is to stop the degradation of the planet''s natural environment.', 'Environment', false, 'https://images.unsplash.com/photo-1564349683136-77e08dba1ef7?w=800'),
('Comic Relief', 'comic-relief', 'Creating a just world free from poverty through the power of entertainment.', 'Comic Relief uses the power of entertainment to drive positive change. We fund projects in the UK and around the world that tackle poverty and social injustice.', 'Poverty Relief', false, 'https://images.unsplash.com/photo-1488521787991-ed7bbaae773c?w=800');
