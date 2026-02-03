
-- COPY THIS INTO SUPABASE SQL EDITOR --

-- 1. Enable RLS
alter default privileges revoke execute on functions from public;

-- 2. PROFILES
create table if not exists profiles (
  id uuid references auth.users on delete cascade not null primary key,
  username text,
  level int default 1,
  xp int default 0,
  gold int default 0,
  attributes jsonb default '{"Creativity": 10, "Courage": 10, "Wealth": 10, "Connection": 10, "Health": 10, "Personality": 10, "Discipline": 10}'::jsonb,
  title text default 'The Awakened',
  age int,
  height text,
  weight text,
  occupation text,
  story text,
  strength text,
  weakness text,
  main_goal text,
  player_class text,
  last_bonus_date timestamp with time zone,
  badges text[] default '{}'::text[],
  updated_at timestamp with time zone default timezone('utc'::text, now())
);

alter table profiles enable row level security;
create policy "Users can view own profile" on profiles for select using (auth.uid() = id);
create policy "Users can update own profile" on profiles for update using (auth.uid() = id);
create policy "Users can insert own profile" on profiles for insert with check (auth.uid() = id);

-- 3. QUESTS
create table if not exists quests (
  id text not null primary key, 
  user_id uuid references auth.users on delete cascade not null,
  title text not null,
  description text,
  rank text check (rank in ('E', 'D', 'C', 'B', 'A', 'S')),
  status text check (status in ('PENDING', 'COMPLETED', 'FAILED')) default 'PENDING',
  attribute_rewards jsonb default '[]'::jsonb,
  due_date timestamp with time zone,
  completed_at timestamp with time zone,
  type text default 'DAILY',
  source text default 'SYSTEM', 
  external_id text,
  priority text default 'MEDIUM',
  recurrence_config jsonb, -- NEW FIELD FOR COMPLEX RECURRENCE
  subtasks jsonb default '[]'::jsonb,
  created_at timestamp with time zone default timezone('utc'::text, now())
);

alter table quests enable row level security;
create policy "Users can CRUD own quests" on quests for all using (auth.uid() = user_id);

-- 4. INVENTORY (SHOP ITEMS)
create table if not exists inventory (
  id text not null primary key,
  user_id uuid references auth.users on delete cascade not null,
  item_name text not null,
  cost int not null,
  description text,
  type text default 'REAL_WORLD',
  created_at timestamp with time zone default timezone('utc'::text, now())
);

alter table inventory enable row level security;
create policy "Users can CRUD own inventory" on inventory for all using (auth.uid() = user_id);

-- 5. PURCHASED ITEMS (USER BAG)
create table if not exists purchased_items (
  id uuid default gen_random_uuid() primary key,
  user_id uuid references auth.users on delete cascade not null,
  item_name text not null,
  cost int not null,
  purchased_at timestamp with time zone default timezone('utc'::text, now()),
  status text default 'AVAILABLE', -- AVAILABLE, USED
  used_at timestamp with time zone
);

alter table purchased_items enable row level security;
create policy "Users can view purchases" on purchased_items for select using (auth.uid() = user_id);
create policy "Users can insert purchases" on purchased_items for insert with check (auth.uid() = user_id);
create policy "Users can update purchases" on purchased_items for update using (auth.uid() = user_id);

-- 6. AUDIT LOG
create table if not exists audit_log (
  id uuid default gen_random_uuid() primary key,
  user_id uuid references auth.users on delete cascade not null,
  action text not null,
  xp_change int,
  gold_change int,
  timestamp timestamp with time zone default timezone('utc'::text, now())
);

alter table audit_log enable row level security;
create policy "Users can insert logs" on audit_log for insert with check (auth.uid() = user_id);
create policy "Users can view logs" on audit_log for select using (auth.uid() = user_id);

-- 7. PROCESSED EMAILS (AI CACHE)
create table if not exists processed_emails (
  id text not null primary key, -- Gmail Message ID
  user_id uuid references auth.users on delete cascade not null,
  subject text,
  sender text,
  snippet text,
  is_important boolean default false,
  summary text,
  received_at timestamp with time zone,
  created_at timestamp with time zone default timezone('utc'::text, now())
);

alter table processed_emails enable row level security;
create policy "Users can CRUD own emails" on processed_emails for all using (auth.uid() = user_id);

-- 8. NOTES (ARCHIVES)
create table if not exists notes (
  id text not null primary key, -- Updated to text to match nanoid() usage in frontend
  user_id uuid references auth.users on delete cascade not null,
  title text,
  content text,
  color text default 'DEFAULT',
  is_pinned boolean default false,
  updated_at timestamp with time zone default timezone('utc'::text, now()),
  created_at timestamp with time zone default timezone('utc'::text, now())
);

alter table notes enable row level security;
create policy "Users can CRUD own notes" on notes for all using (auth.uid() = user_id);
