-- Supabase/PostgreSQL schema for Movement Disorders Clinic Lahore.
-- Enable Row Level Security and create an authenticated admin user before production use.
create table public.appointments (
  id uuid primary key default gen_random_uuid(),
  patient_name text not null check (char_length(patient_name) between 2 and 100),
  phone text not null,
  preferred_date date not null,
  visit_type text not null check (visit_type in ('First consultation', 'Follow-up consultation')),
  reason text not null,
  message text,
  status text not null default 'new' check (status in ('new', 'confirmed', 'completed', 'cancelled')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index appointments_date_idx on public.appointments (preferred_date);
create index appointments_status_idx on public.appointments (status);

alter table public.appointments enable row level security;

-- Public website can submit a request, but cannot read or update patient records.
create policy "Anyone can submit appointment requests"
  on public.appointments for insert
  with check (true);

-- Only signed-in clinic staff can view and manage appointments.
create policy "Authenticated staff can read appointments"
  on public.appointments for select
  to authenticated using (true);

create policy "Authenticated staff can update appointments"
  on public.appointments for update
  to authenticated using (true) with check (true);
