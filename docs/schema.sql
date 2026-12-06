create table public.users (
  user_id uuid primary key default gen_random_uuid(),
  auth_id uuid not null unique references auth.users(id) on delete cascade,
  full_name text not null,
  date_of_birth date,
  email text not null unique,
  created_at timestamptz not null default now()
);

create table public.workouts (
  workout_id bigint generated always as identity primary key,
  user_id uuid not null references public.users(user_id) on delete cascade,
  workout_date date not null,
  duration_minutes int not null check (duration_minutes > 0),
  notes text
);

create table public.exercises (
  exercise_id bigint generated always as identity primary key,
  workout_id bigint not null references public.workouts(workout_id) on delete cascade,
  exercise_name text not null,
  sets int not null check (sets > 0),
  repetitions int not null check (repetitions > 0),
  weight_kg numeric check (weight_kg >= 0)
);

create table public.meals (
  meal_id bigint generated always as identity primary key,
  user_id uuid not null references public.users(user_id) on delete cascade,
  description text not null,
  meal_type text not null,
  meal_datetime timestamptz not null,
  calories int not null check (calories >= 0),
  protein_g numeric not null check (protein_g >= 0),
  carbs_g numeric not null check (carbs_g >= 0),
  fat_g numeric check (fat_g >= 0)
);

create table public.health_records (
  record_id bigint generated always as identity primary key,
  user_id uuid not null references public.users(user_id) on delete cascade,
  record_type text not null,
  title text not null,
  description text,
  record_date date not null
);

create table public.sleep_logs (
  sleep_id bigint generated always as identity primary key,
  user_id uuid not null references public.users(user_id) on delete cascade,
  sleep_start timestamptz not null,
  sleep_end timestamptz not null,
  notes text,
  check (sleep_end > sleep_start)
);

create table public.water_logs (
  water_log_id bigint generated always as identity primary key,
  user_id uuid not null references public.users(user_id) on delete cascade,
  amount_ml int not null check (amount_ml > 0),
  logged_at timestamptz not null default now()
);

create table public.activity_log (
  activity_id bigint generated always as identity primary key,
  user_id uuid not null references public.users(user_id) on delete cascade,
  activity_date date not null,
  steps int not null default 0 check (steps >= 0),
  walking_minutes int not null check (walking_minutes >= 0)
);

create table public.ai_interactions (
  interaction_id bigint generated always as identity primary key,
  user_id uuid not null references public.users(user_id) on delete cascade,
  user_message text not null,
  assistant_response text not null,
  created_at timestamptz not null default now()
);

-- Maps the logged-in Supabase user to their row in public.users
create function public.current_user_id() returns uuid
language sql stable security definer set search_path = public as $$
  select user_id from public.users where auth_id = auth.uid()
$$;

-- Creates a public.users row automatically when someone signs up
create function public.handle_new_user() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  insert into public.users (auth_id, full_name, email)
  values (new.id, coalesce(new.raw_user_meta_data->>'full_name', 'New user'), new.email);
  return new;
end $$;

create trigger on_auth_user_created
after insert on auth.users
for each row execute function public.handle_new_user();

-- Row Level Security: each user sees only their own data
alter table public.users enable row level security;
create policy "own profile read" on public.users for select to authenticated using (auth_id = auth.uid());
create policy "own profile update" on public.users for update to authenticated
  using (auth_id = auth.uid()) with check (auth_id = auth.uid());

do $$
declare t text;
begin
  foreach t in array array['workouts','meals','health_records','sleep_logs','water_logs','activity_log','ai_interactions']
  loop
    execute format('alter table public.%I enable row level security', t);
    execute format('create policy "own rows" on public.%I for all to authenticated
      using (user_id = public.current_user_id()) with check (user_id = public.current_user_id())', t);
  end loop;
end $$;

alter table public.exercises enable row level security;
create policy "own exercises" on public.exercises for all to authenticated
  using (exists (select 1 from public.workouts w where w.workout_id = exercises.workout_id and w.user_id = public.current_user_id()))
  with check (exists (select 1 from public.workouts w where w.workout_id = exercises.workout_id and w.user_id = public.current_user_id()));



-- ---------- Added after the first schema ----------

-- AI data sharing setting (off by default)
alter table public.users add column share_data_with_ai boolean not null default false;

-- Weekly workout plan
create table public.workout_plan (
  plan_id bigint generated always as identity primary key,
  user_id uuid not null references public.users(user_id) on delete cascade,
  day_of_week int not null check (day_of_week between 1 and 7),
  focus text not null,
  exercises text[] not null default '{}',
  unique (user_id, day_of_week)
);
alter table public.workout_plan enable row level security;
create policy "own rows" on public.workout_plan for all to authenticated
  using (user_id = public.current_user_id()) with check (user_id = public.current_user_id());

-- Per-user usage counting for rate limits
create table public.api_usage (
  id bigint generated always as identity primary key,
  user_id uuid not null references public.users(user_id) on delete cascade,
  kind text not null,
  created_at timestamptz not null default now()
);
create index on public.api_usage (user_id, kind, created_at desc);
alter table public.api_usage enable row level security;
create policy "read own usage" on public.api_usage for select to authenticated
  using (user_id = public.current_user_id());

create function public.use_quota(p_kind text, p_daily int, p_per_minute int) returns text
language plpgsql security definer set search_path = public as $$
declare uid uuid := public.current_user_id(); day_count int; min_count int;
begin
  if uid is null then return 'unauthorized'; end if;
  select count(*) into day_count from api_usage
    where user_id = uid and kind = p_kind and created_at > now() - interval '24 hours';
  if day_count >= p_daily then return 'daily'; end if;
  select count(*) into min_count from api_usage
    where user_id = uid and kind = p_kind and created_at > now() - interval '1 minute';
  if min_count >= p_per_minute then return 'minute'; end if;
  insert into api_usage (user_id, kind) values (uid, p_kind);
  return 'ok';
end $$;
revoke all on function public.use_quota(text, int, int) from public, anon;
grant execute on function public.use_quota(text, int, int) to authenticated;

-- User feedback (problems and suggestions)
create table public.feedback (
  feedback_id bigint generated always as identity primary key,
  user_id uuid not null references public.users(user_id) on delete cascade,
  kind text not null check (kind in ('problem', 'suggestion')),
  message text not null check (char_length(message) between 10 and 1000),
  page text,
  created_at timestamptz not null default now()
);
alter table public.feedback enable row level security;
create policy "insert own feedback" on public.feedback for insert to authenticated
  with check (user_id = public.current_user_id());
create policy "read own feedback" on public.feedback for select to authenticated
  using (user_id = public.current_user_id());