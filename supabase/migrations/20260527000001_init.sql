-- ============================================================
-- Profiles (extends auth.users with app-level fields)
-- ============================================================
create table public.profiles (
  id         uuid primary key references auth.users(id) on delete cascade,
  name       text not null,
  role       text not null default 'MEMBER' check (role in ('ADMIN', 'MEMBER')),
  created_at timestamptz default now()
);

-- Auto-create profile row when a user signs up
create function public.handle_new_user()
returns trigger language plpgsql security definer set search_path = public
as $$
begin
  insert into public.profiles (id, name)
  values (new.id, coalesce(new.raw_user_meta_data->>'name', new.email));
  return new;
end;
$$;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- ============================================================
-- updated_at helper
-- ============================================================
create function public.set_updated_at()
returns trigger language plpgsql as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

-- ============================================================
-- Companies
-- ============================================================
create table public.companies (
  id         uuid primary key default gen_random_uuid(),
  name       text not null,
  website    text,
  industry   text,
  phone      text,
  address    text,
  owner_id   uuid not null references public.profiles(id),
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);

create trigger set_updated_at_companies
  before update on public.companies
  for each row execute function public.set_updated_at();

-- ============================================================
-- Contacts
-- ============================================================
create table public.contacts (
  id          uuid primary key default gen_random_uuid(),
  first_name  text not null,
  last_name   text not null,
  email       text,
  phone       text,
  title       text,
  company_id  uuid references public.companies(id) on delete set null,
  owner_id    uuid not null references public.profiles(id),
  created_at  timestamptz default now(),
  updated_at  timestamptz default now()
);

create trigger set_updated_at_contacts
  before update on public.contacts
  for each row execute function public.set_updated_at();

-- ============================================================
-- Deals
-- ============================================================
create table public.deals (
  id                  uuid primary key default gen_random_uuid(),
  title               text not null,
  value               numeric,
  stage               text not null default 'LEAD'
                        check (stage in ('LEAD','QUALIFIED','PROPOSAL','NEGOTIATION','WON','LOST')),
  expected_close_date date,
  contact_id          uuid references public.contacts(id) on delete set null,
  company_id          uuid references public.companies(id) on delete set null,
  owner_id            uuid not null references public.profiles(id),
  created_at          timestamptz default now(),
  updated_at          timestamptz default now()
);

create trigger set_updated_at_deals
  before update on public.deals
  for each row execute function public.set_updated_at();

-- ============================================================
-- Activities
-- ============================================================
create table public.activities (
  id            uuid primary key default gen_random_uuid(),
  type          text not null check (type in ('CALL','EMAIL','MEETING','NOTE')),
  subject       text not null,
  body          text,
  activity_date timestamptz default now(),
  contact_id    uuid references public.contacts(id) on delete cascade,
  deal_id       uuid references public.deals(id) on delete cascade,
  user_id       uuid not null references public.profiles(id),
  created_at    timestamptz default now()
);

-- ============================================================
-- Row Level Security
-- ============================================================

-- profiles: users can read all, update only their own
alter table public.profiles enable row level security;
create policy "Profiles are readable by authenticated users"
  on public.profiles for select using (auth.role() = 'authenticated');
create policy "Users can update own profile"
  on public.profiles for update using (id = auth.uid());

-- Helper: is the current user an ADMIN?
create function public.is_admin()
returns boolean language sql security definer stable as $$
  select exists (select 1 from public.profiles where id = auth.uid() and role = 'ADMIN')
$$;

-- companies
alter table public.companies enable row level security;
create policy "Read companies" on public.companies for select using (auth.role() = 'authenticated');
create policy "Insert companies" on public.companies for insert with check (owner_id = auth.uid());
create policy "Update companies" on public.companies for update using (owner_id = auth.uid() or public.is_admin());
create policy "Delete companies" on public.companies for delete using (owner_id = auth.uid() or public.is_admin());

-- contacts
alter table public.contacts enable row level security;
create policy "Read contacts" on public.contacts for select using (auth.role() = 'authenticated');
create policy "Insert contacts" on public.contacts for insert with check (owner_id = auth.uid());
create policy "Update contacts" on public.contacts for update using (owner_id = auth.uid() or public.is_admin());
create policy "Delete contacts" on public.contacts for delete using (owner_id = auth.uid() or public.is_admin());

-- deals
alter table public.deals enable row level security;
create policy "Read deals" on public.deals for select using (auth.role() = 'authenticated');
create policy "Insert deals" on public.deals for insert with check (owner_id = auth.uid());
create policy "Update deals" on public.deals for update using (owner_id = auth.uid() or public.is_admin());
create policy "Delete deals" on public.deals for delete using (owner_id = auth.uid() or public.is_admin());

-- activities
alter table public.activities enable row level security;
create policy "Read activities" on public.activities for select using (auth.role() = 'authenticated');
create policy "Insert activities" on public.activities for insert with check (user_id = auth.uid());
create policy "Update activities" on public.activities for update using (user_id = auth.uid() or public.is_admin());
create policy "Delete activities" on public.activities for delete using (user_id = auth.uid() or public.is_admin());
