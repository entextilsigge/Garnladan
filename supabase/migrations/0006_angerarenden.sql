-- Ångrade köp via knappen "Ångra ditt köp". Körs en gång i Supabase SQL Editor.
-- RLS på utan policy: bara servern (service role) kommer åt raderna.
create table if not exists withdrawals (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  order_id text not null,
  name text not null,
  email text not null,
  items text not null default ''
);
alter table withdrawals enable row level security;
