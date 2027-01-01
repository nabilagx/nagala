-- NAGALA Early Access commerce schema
-- Orders are created by authenticated customers and reviewed manually by admins.
create table if not exists public.orders (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  product_id text not null,
  product_name text not null,
  customer_name text not null,
  customer_phone text not null,
  amount integer not null check (amount >= 0),
  status text not null default 'WAITING_PAYMENT'
    check (status in ('PENDING_CONFIRMATION','WAITING_PAYMENT','PAYMENT_REVIEW','PAID','PROCESSING','COMPLETED','CANCELLED')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

alter table public.orders enable row level security;
revoke all on public.orders from anon, authenticated;
grant select, insert on public.orders to authenticated;

drop policy if exists "Customers can read own orders" on public.orders;
create policy "Customers can read own orders"
  on public.orders for select to authenticated
  using ((select auth.uid()) = user_id);

drop policy if exists "Customers can create own pending orders" on public.orders;
create policy "Customers can create own pending orders"
  on public.orders for insert to authenticated
  with check (
    (select auth.uid()) = user_id
    and status = 'WAITING_PAYMENT'
    and length(trim(customer_name)) between 2 and 120
    and length(regexp_replace(customer_phone, '[^0-9]', '', 'g')) between 9 and 15
  );

create index if not exists orders_user_created_at_idx
  on public.orders(user_id, created_at desc);
