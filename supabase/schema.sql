-- Run once in Supabase SQL Editor. No browser access. Single backend writer.
create table if not exists public.auction_state (
  id text primary key check (id = 'main'),
  rooms jsonb not null default '[]'::jsonb check (jsonb_typeof(rooms) = 'array'),
  updated_at timestamptz not null default now()
);
alter table public.auction_state enable row level security;
revoke all on public.auction_state from public, anon, authenticated;
grant select, insert, update, delete on public.auction_state to service_role;
-- One JSON snapshot atomically commits rooms, bids, members and purchases.
-- Do not expose this table: it contains private session credentials.
