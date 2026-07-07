-- Standalone SaaS schema with tenant isolation.
create extension if not exists "uuid-ossp";

create table if not exists public.tenants (
  id uuid primary key default uuid_generate_v4(),
  name text not null,
  created_at timestamptz not null default now()
);

create table if not exists public.user_profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  tenant_id uuid not null references public.tenants(id) on delete cascade,
  role text not null check (role in ('owner','admin','agent','coordinator','buyer')),
  full_name text,
  created_at timestamptz not null default now()
);

create table if not exists public.associations (
  id uuid primary key default uuid_generate_v4(),
  tenant_id uuid not null references public.tenants(id) on delete cascade,
  name text not null,
  city text,
  state text default 'FL',
  known_requirements jsonb not null default '{}'::jsonb,
  known_required_docs jsonb not null default '[]'::jsonb,
  created_at timestamptz not null default now()
);

create table if not exists public.condo_transactions (
  id uuid primary key default uuid_generate_v4(),
  tenant_id uuid not null references public.tenants(id) on delete cascade,
  association_id uuid references public.associations(id),
  buyer_name text not null,
  buyer_email text,
  property_address text,
  status text not null default 'Incomplete',
  approval_deadline date,
  created_by uuid not null references public.user_profiles(id),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.uploaded_documents (
  id uuid primary key default uuid_generate_v4(),
  tenant_id uuid not null references public.tenants(id) on delete cascade,
  transaction_id uuid not null references public.condo_transactions(id) on delete cascade,
  file_name text not null,
  storage_bucket text not null default 'condo-documents',
  storage_path text not null,
  mime_type text not null,
  document_type text,
  verified boolean not null default false,
  expires_at date,
  metadata jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);

create table if not exists public.requirements_normalized (
  id uuid primary key default uuid_generate_v4(),
  tenant_id uuid not null references public.tenants(id) on delete cascade,
  transaction_id uuid not null references public.condo_transactions(id) on delete cascade,
  source_document_id uuid references public.uploaded_documents(id) on delete set null,
  credit_minimum int,
  down_payment_minimum numeric(5,2),
  income_multiple numeric(5,2),
  board_interview_required boolean,
  pet_restrictions jsonb default '{}'::jsonb,
  rental_restrictions jsonb default '{}'::jsonb,
  required_documents jsonb not null default '[]'::jsonb,
  raw_payload jsonb not null,
  created_at timestamptz not null default now()
);

create table if not exists public.checklist_items (
  id uuid primary key default uuid_generate_v4(),
  tenant_id uuid not null references public.tenants(id) on delete cascade,
  transaction_id uuid not null references public.condo_transactions(id) on delete cascade,
  title text not null,
  status text not null default 'todo' check (status in ('todo','in_progress','completed','blocked')),
  due_date date,
  assigned_to uuid references public.user_profiles(id),
  notes text,
  upload_verification boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.approval_risk_scores (
  id uuid primary key default uuid_generate_v4(),
  tenant_id uuid not null references public.tenants(id) on delete cascade,
  transaction_id uuid not null unique references public.condo_transactions(id) on delete cascade,
  approval_score int not null,
  risk_level text not null,
  risk_summary text not null,
  recommended_next_steps jsonb not null default '[]'::jsonb,
  factors jsonb not null default '{}'::jsonb,
  calculated_at timestamptz not null default now()
);

create table if not exists public.activity_logs (
  id bigint generated always as identity primary key,
  tenant_id uuid not null references public.tenants(id) on delete cascade,
  transaction_id uuid references public.condo_transactions(id) on delete set null,
  event_type text not null,
  payload jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);

create index if not exists idx_tx_tenant_status on public.condo_transactions(tenant_id, status);
create index if not exists idx_docs_tenant_tx on public.uploaded_documents(tenant_id, transaction_id);
create index if not exists idx_req_tenant_tx on public.requirements_normalized(tenant_id, transaction_id);

alter table public.condo_transactions enable row level security;
alter table public.uploaded_documents enable row level security;
alter table public.requirements_normalized enable row level security;
alter table public.checklist_items enable row level security;
alter table public.approval_risk_scores enable row level security;

create policy "tenant transactions access" on public.condo_transactions
for all using (tenant_id in (select tenant_id from public.user_profiles where id = auth.uid()));
