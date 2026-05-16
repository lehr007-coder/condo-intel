create extension if not exists "uuid-ossp";

create table tenants (
  id uuid primary key default uuid_generate_v4(),
  name text not null,
  created_at timestamptz default now()
);

create table transactions (
  id uuid primary key default uuid_generate_v4(),
  tenant_id uuid not null references tenants(id) on delete cascade,
  buyer_name text not null,
  association_name text,
  status text default 'Incomplete',
  approval_score int,
  risk_level text,
  created_at timestamptz default now()
);

create table uploaded_documents (
  id uuid primary key default uuid_generate_v4(),
  transaction_id uuid not null references transactions(id) on delete cascade,
  file_name text not null,
  mime_type text not null,
  storage_path text not null,
  created_at timestamptz default now()
);

create table extracted_requirements (
  id uuid primary key default uuid_generate_v4(),
  transaction_id uuid not null references transactions(id) on delete cascade,
  requirements jsonb not null,
  required_documents jsonb not null,
  created_at timestamptz default now()
);
