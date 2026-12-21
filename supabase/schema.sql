-- ============================================================================
-- nextkept. — Supabase Database Schema, RLS Policies & Public Booking RPC
-- Run this entire script ONCE in Supabase Dashboard -> SQL Editor -> New Query
-- ============================================================================

-- 1. Ensure public schema is accessible to API roles
grant usage on schema public to anon, authenticated;

-- ----------------------------------------------------------------------------
-- 2. TABLES
-- ----------------------------------------------------------------------------

create table if not exists public.businesses (
  id text primary key,
  owner_id uuid not null references auth.users(id) on delete cascade,
  name text not null,
  handle text not null unique,
  tier text not null default 'solo' check (tier in ('solo', 'salon')),
  plan_price numeric(10, 2) not null default 39.99,
  category text not null default 'Esthetics & Skincare',
  tagline text not null default '',
  bio text not null default '',
  phone text not null default '',
  email text not null default '',
  address text not null default '',
  city text not null default '',
  state text not null default '',
  zip text not null default '',
  rating numeric(3, 2) not null default 5.0,
  review_count integer not null default 0,
  cover_image text not null default '',
  avatar text not null default '',
  accent_color text not null default '#C9A86A',
  booking_approval_mode text not null default 'requires_approval' check (booking_approval_mode in ('instant', 'requires_approval')),
  deposit_required boolean not null default true,
  deposit_percentage integer not null default 25,
  cancellation_hours integer not null default 24,
  instagram text,
  website text,
  amenities jsonb not null default '[]'::jsonb,
  look_busy_mode text not null default 'moderate' check (look_busy_mode in ('off', 'conservative', 'moderate', 'aggressive')),
  show_scarcity_badge boolean not null default true,
  custom_waiver_title text not null default 'Client Consultation & Service Release',
  custom_waiver_text text not null default 'I confirm that I have disclosed all active medical conditions and allergies truthfully.',
  require_signature boolean not null default true,
  intake_fields jsonb not null default '[]'::jsonb,
  created_at timestamptz not null default now()
);

create index if not exists idx_businesses_owner on public.businesses(owner_id);
create index if not exists idx_businesses_handle on public.businesses(lower(handle));

create table if not exists public.providers (
  id text primary key,
  business_id text not null references public.businesses(id) on delete cascade,
  name text not null,
  role text not null default 'owner' check (role in ('owner', 'manager', 'staff', 'booth_renter')),
  title text not null default 'Founder & Lead Specialist',
  avatar text not null default '',
  bio text not null default '',
  specialties jsonb not null default '[]'::jsonb,
  commission_rate integer not null default 100,
  booth_rent_fee numeric(10, 2),
  schedule_summary text not null default 'Tue–Sat, 9 AM – 6 PM',
  working_days jsonb not null default '["Tue","Wed","Thu","Fri","Sat"]'::jsonb,
  created_at timestamptz not null default now()
);

create index if not exists idx_providers_business on public.providers(business_id);

create table if not exists public.services (
  id text primary key,
  business_id text not null references public.businesses(id) on delete cascade,
  name text not null,
  category text not null default 'General',
  duration_minutes integer not null default 60,
  buffer_minutes integer not null default 15,
  price numeric(10, 2) not null default 0,
  deposit_amount numeric(10, 2) not null default 0,
  description text not null default '',
  provider_ids jsonb not null default '[]'::jsonb,
  popular boolean not null default false,
  created_at timestamptz not null default now()
);

create index if not exists idx_services_business on public.services(business_id);

create table if not exists public.clients (
  id text primary key,
  business_id text not null references public.businesses(id) on delete cascade,
  name text not null,
  email text not null default '',
  phone text not null default '',
  avatar text,
  tags jsonb not null default '[]'::jsonb,
  formula_notes text not null default '',
  allergies text,
  total_spend numeric(10, 2) not null default 0,
  total_visits integer not null default 0,
  last_visit_date text not null default '',
  intake_form_completed boolean not null default false,
  created_at timestamptz not null default now()
);

create index if not exists idx_clients_business on public.clients(business_id);

create table if not exists public.appointments (
  id text primary key,
  business_id text not null references public.businesses(id) on delete cascade,
  provider_id text not null,
  provider_name text not null,
  client_id text not null,
  client_name text not null,
  client_email text not null default '',
  client_phone text not null default '',
  service_ids jsonb not null default '[]'::jsonb,
  service_names jsonb not null default '[]'::jsonb,
  date text not null,
  start_time text not null,
  end_time text not null,
  duration_minutes integer not null default 60,
  total_price numeric(10, 2) not null default 0,
  deposit_paid numeric(10, 2) not null default 0,
  status text not null default 'pending_approval' check (
    status in ('pending_approval', 'confirmed', 'arrived', 'in_service', 'completed', 'declined', 'cancelled')
  ),
  notes text,
  decline_reason text,
  intake_form_answers jsonb,
  created_at timestamptz not null default now()
);

create index if not exists idx_appointments_business_date on public.appointments(business_id, date);

-- Double-booking protection: reject overlapping active bookings for the same provider + slot
create unique index if not exists uniq_active_provider_slot
  on public.appointments(business_id, provider_id, date, start_time)
  where status not in ('cancelled', 'declined');

create table if not exists public.products (
  id text primary key,
  business_id text not null references public.businesses(id) on delete cascade,
  name text not null,
  category text not null default 'Retail',
  price numeric(10, 2) not null default 0,
  cost numeric(10, 2) not null default 0,
  stock integer not null default 0,
  sku text not null default '',
  created_at timestamptz not null default now()
);

create index if not exists idx_products_business on public.products(business_id);

create table if not exists public.transactions (
  id text primary key,
  business_id text not null references public.businesses(id) on delete cascade,
  appointment_id text,
  client_name text not null,
  date text not null,
  subtotal numeric(10, 2) not null default 0,
  tip_percentage numeric(5, 2) not null default 0,
  tip_amount numeric(10, 2) not null default 0,
  tax numeric(10, 2) not null default 0,
  total numeric(10, 2) not null default 0,
  payment_method text not null default 'card' check (payment_method in ('card', 'cash', 'apple_pay', 'card_on_file')),
  items jsonb not null default '[]'::jsonb,
  receipt_number text not null,
  created_at timestamptz not null default now()
);

create index if not exists idx_transactions_business on public.transactions(business_id);

-- ----------------------------------------------------------------------------
-- 3. EXPLICIT API ACCESS GRANTS (safe even with auto-grant unchecked)
-- ----------------------------------------------------------------------------

grant select on public.businesses, public.providers, public.services to anon;
grant select, insert, update, delete on
  public.businesses,
  public.providers,
  public.services,
  public.clients,
  public.appointments,
  public.products,
  public.transactions
to authenticated;

-- ----------------------------------------------------------------------------
-- 4. ROW LEVEL SECURITY (RLS)
-- ----------------------------------------------------------------------------

alter table public.businesses enable row level security;
alter table public.providers enable row level security;
alter table public.services enable row level security;
alter table public.clients enable row level security;
alter table public.appointments enable row level security;
alter table public.products enable row level security;
alter table public.transactions enable row level security;

-- Helper function to check business ownership
create or replace function public.is_business_owner(p_business_id text)
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1
    from public.businesses b
    where b.id = p_business_id
      and b.owner_id = auth.uid()
  );
$$;

-- Businesses: public directory & booking site can read; only owner can modify
drop policy if exists "Public can view businesses" on public.businesses;
create policy "Public can view businesses"
  on public.businesses for select
  to anon, authenticated
  using (true);

drop policy if exists "Owners can insert their own businesses" on public.businesses;
create policy "Owners can insert their own businesses"
  on public.businesses for insert
  to authenticated
  with check (auth.uid() = owner_id);

drop policy if exists "Owners can update their own businesses" on public.businesses;
create policy "Owners can update their own businesses"
  on public.businesses for update
  to authenticated
  using (auth.uid() = owner_id)
  with check (auth.uid() = owner_id);

drop policy if exists "Owners can delete their own businesses" on public.businesses;
create policy "Owners can delete their own businesses"
  on public.businesses for delete
  to authenticated
  using (auth.uid() = owner_id);

-- Providers: public can view for booking; only owner can modify
drop policy if exists "Public can view providers" on public.providers;
create policy "Public can view providers"
  on public.providers for select
  to anon, authenticated
  using (true);

drop policy if exists "Owners manage providers" on public.providers;
create policy "Owners manage providers"
  on public.providers for all
  to authenticated
  using (public.is_business_owner(business_id))
  with check (public.is_business_owner(business_id));

-- Services: public can view menu; only owner can modify
drop policy if exists "Public can view services" on public.services;
create policy "Public can view services"
  on public.services for select
  to anon, authenticated
  using (true);

drop policy if exists "Owners manage services" on public.services;
create policy "Owners manage services"
  on public.services for all
  to authenticated
  using (public.is_business_owner(business_id))
  with check (public.is_business_owner(business_id));

-- Clients: private to business owner only
drop policy if exists "Owners manage clients" on public.clients;
create policy "Owners manage clients"
  on public.clients for all
  to authenticated
  using (public.is_business_owner(business_id))
  with check (public.is_business_owner(business_id));

-- Appointments: private to business owner only (guests use RPC below)
drop policy if exists "Owners manage appointments" on public.appointments;
create policy "Owners manage appointments"
  on public.appointments for all
  to authenticated
  using (public.is_business_owner(business_id))
  with check (public.is_business_owner(business_id));

-- Products: private to business owner only
drop policy if exists "Owners manage products" on public.products;
create policy "Owners manage products"
  on public.products for all
  to authenticated
  using (public.is_business_owner(business_id))
  with check (public.is_business_owner(business_id));

-- Transactions: private to business owner only
drop policy if exists "Owners manage transactions" on public.transactions;
create policy "Owners manage transactions"
  on public.transactions for all
  to authenticated
  using (public.is_business_owner(business_id))
  with check (public.is_business_owner(business_id));

-- ----------------------------------------------------------------------------
-- 5. PUBLIC BOOKING RPC FUNCTIONS (Guest booking without exposing client PII)
-- ----------------------------------------------------------------------------

-- Returns only busy slot times for a business (no client names/emails/phones)
create or replace function public.get_booked_slots(p_business_id text)
returns table (
  provider_id text,
  date text,
  start_time text,
  end_time text,
  duration_minutes integer
)
language sql
stable
security definer
set search_path = public
as $$
  select a.provider_id, a.date, a.start_time, a.end_time, a.duration_minutes
  from public.appointments a
  where a.business_id = p_business_id
    and a.status not in ('cancelled', 'declined');
$$;

grant execute on function public.get_booked_slots(text) to anon, authenticated;

-- Allows any guest to submit a booking request without creating an account
create or replace function public.create_public_booking(
  p_id text,
  p_business_id text,
  p_provider_id text,
  p_provider_name text,
  p_client_id text,
  p_client_name text,
  p_client_email text,
  p_client_phone text,
  p_service_ids jsonb,
  p_service_names jsonb,
  p_date text,
  p_start_time text,
  p_end_time text,
  p_duration_minutes integer,
  p_total_price numeric,
  p_deposit_paid numeric,
  p_notes text default null,
  p_intake_form_answers jsonb default null
)
returns public.appointments
language plpgsql
security definer
set search_path = public
as $$
declare
  v_approval_mode text;
  v_status text;
  v_row public.appointments;
  v_existing_client_id text;
begin
  -- Verify business exists and read its approval mode
  select booking_approval_mode into v_approval_mode
  from public.businesses
  where id = p_business_id;

  if v_approval_mode is null then
    raise exception 'Business not found';
  end if;

  v_status := case when v_approval_mode = 'instant' then 'confirmed' else 'pending_approval' end;

  -- Upsert client record automatically for this business
  select id into v_existing_client_id
  from public.clients
  where business_id = p_business_id
    and lower(email) = lower(p_client_email)
  limit 1;

  if v_existing_client_id is null then
    insert into public.clients (
      id, business_id, name, email, phone, tags, formula_notes,
      total_spend, total_visits, last_visit_date, intake_form_completed
    ) values (
      p_client_id, p_business_id, p_client_name, p_client_email, p_client_phone,
      '["Online Booking"]'::jsonb, '', p_total_price, 1, p_date,
      (p_intake_form_answers is not null)
    );
    v_existing_client_id := p_client_id;
  else
    update public.clients
    set
      total_visits = total_visits + 1,
      last_visit_date = p_date,
      intake_form_completed = intake_form_completed or (p_intake_form_answers is not null)
    where id = v_existing_client_id;
  end if;

  -- Insert appointment (unique index rejects double-bookings automatically)
  insert into public.appointments (
    id, business_id, provider_id, provider_name,
    client_id, client_name, client_email, client_phone,
    service_ids, service_names, date, start_time, end_time,
    duration_minutes, total_price, deposit_paid, status,
    notes, intake_form_answers
  ) values (
    p_id, p_business_id, p_provider_id, p_provider_name,
    v_existing_client_id, p_client_name, p_client_email, p_client_phone,
    p_service_ids, p_service_names, p_date, p_start_time, p_end_time,
    p_duration_minutes, p_total_price, p_deposit_paid, v_status,
    p_notes, p_intake_form_answers
  )
  returning * into v_row;

  return v_row;
end;
$$;

grant execute on function public.create_public_booking(
  text, text, text, text, text, text, text, text,
  jsonb, jsonb, text, text, text, integer, numeric, numeric, text, jsonb
) to anon, authenticated;
