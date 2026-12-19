-- Zeno Finance: Account deletion requests & verification audit log.
-- Security model: RLS is ON with NO public policies. Anon and authenticated users cannot
-- read or write this table. All operations run strictly server-side via the `account-deletion`
-- Supabase Edge Function using the service-role key.

create table if not exists public.account_deletion_requests (
  id                uuid primary key default gen_random_uuid(),
  email_hash        text not null,
  email             text,
  reason            text,
  confirm_permanent boolean not null default false check (confirm_permanent = true),
  status            text not null default 'pending_verification'
                      check (status in ('pending_verification', 'processing', 'completed', 'expired', 'failed')),
  token_hash        text,
  token_expires_at  timestamptz,
  verified_at       timestamptz,
  completed_at      timestamptz,
  deletion_summary  jsonb not null default '{}'::jsonb,
  ip_hash           text,
  user_agent        text,
  created_at        timestamptz not null default now(),
  updated_at        timestamptz not null default now(),
  constraint account_deletion_reason_len check (reason is null or char_length(reason) <= 500)
);

create unique index if not exists account_deletion_token_hash_key
  on public.account_deletion_requests (token_hash)
  where token_hash is not null;

create index if not exists account_deletion_email_hash_idx
  on public.account_deletion_requests (email_hash, created_at desc);

create index if not exists account_deletion_status_idx
  on public.account_deletion_requests (status);

alter table public.account_deletion_requests enable row level security;
revoke all on public.account_deletion_requests from anon, authenticated;
