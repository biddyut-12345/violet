-- Run this in Supabase SQL Editor. Enable Email OTP in Authentication > Providers > Email.
create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  username text not null,
  email text,
  is_admin boolean not null default false,
  progress integer not null default 0,
  created_at timestamptz not null default now()
);
create table if not exists public.login_events (
  id bigint generated always as identity primary key,
  user_id uuid not null references auth.users(id) on delete cascade,
  created_at timestamptz not null default now()
);
alter table public.profiles enable row level security;
alter table public.login_events enable row level security;

create or replace function public.handle_new_user()
returns trigger language plpgsql security definer set search_path = public
as $$
begin
  insert into public.profiles(id, username, email)
  values(new.id, coalesce(new.raw_user_meta_data->>'username','Member'), new.email);
  return new;
end;
$$;
drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created after insert on auth.users
for each row execute procedure public.handle_new_user();

-- Members can read/update only their own profile. Admins can read all profiles.
create policy "read own or admin profiles" on public.profiles for select to authenticated
using (auth.uid() = id or exists(select 1 from public.profiles p where p.id=auth.uid() and p.is_admin));
create policy "update own profile" on public.profiles for update to authenticated
using (auth.uid() = id) with check (auth.uid() = id);
create policy "insert own login event" on public.login_events for insert to authenticated
with check (auth.uid() = user_id);
create policy "read own or admin login events" on public.login_events for select to authenticated
using (auth.uid() = user_id or exists(select 1 from public.profiles p where p.id=auth.uid() and p.is_admin));

-- IMPORTANT: After creating your account, find its UUID in Authentication > Users.
-- Then run this separately, replacing the UUID:
-- update public.profiles set is_admin = true where id = 'YOUR-ADMIN-USER-UUID';
-- Never grant admin from browser code. Never expose service-role keys.
