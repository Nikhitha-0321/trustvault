-- Run in Supabase SQL Editor. Storage bucket must be created separately as private.
create extension if not exists pgcrypto;
create table if not exists public.documents (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null references auth.users(id) on delete cascade,
  file_name text not null,
  storage_path text not null unique,
  mime_type text not null,
  size_bytes bigint not null check (size_bytes > 0),
  created_at timestamptz not null default now()
);
create table if not exists public.document_shares (
  document_id uuid not null references public.documents(id) on delete cascade,
  user_id uuid not null references auth.users(id) on delete cascade,
  permission text not null check (permission in ('VIEW','DOWNLOAD')),
  granted_by uuid not null references auth.users(id),
  created_at timestamptz not null default now(),
  primary key(document_id,user_id)
);
create table if not exists public.audit_logs (
  id bigint generated always as identity primary key,
  actor_id uuid references auth.users(id),
  action text not null,
  document_id uuid,
  target_user_id uuid,
  details jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);
create or replace function public.reject_audit_mutation() returns trigger language plpgsql as $$
begin raise exception 'audit log is append-only'; end; $$;
drop trigger if exists audit_no_update on public.audit_logs;
create trigger audit_no_update before update or delete on public.audit_logs for each row execute function public.reject_audit_mutation();
alter table public.documents enable row level security;
alter table public.document_shares enable row level security;
alter table public.audit_logs enable row level security;
-- Backend uses service role only after performing explicit authorization checks.
-- No client-side policies are granted: clients must use the API for document operations.
revoke all on public.documents, public.document_shares, public.audit_logs from anon, authenticated;
