create table if not exists public.payment_methods (
  id uuid primary key default gen_random_uuid(),
  name text not null check (length(trim(name)) between 2 and 60),
  account_number text not null check (length(trim(account_number)) between 2 and 120),
  account_name text not null check (length(trim(account_name)) between 2 and 120),
  icon_class text not null default 'fa-solid fa-wallet'
    check (icon_class ~ '^fa-(brands|solid|regular) fa-[a-z0-9-]+$'),
  instructions text not null default '',
  active boolean not null default true,
  sort_order integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
alter table public.payment_methods enable row level security;
revoke all on public.payment_methods from anon, authenticated;
grant select on public.payment_methods to anon, authenticated;
grant insert, update, delete on public.payment_methods to authenticated;
create policy "Public can read active payment methods"
  on public.payment_methods for select to anon, authenticated
  using (active = true);
create policy "Admins manage payment methods"
  on public.payment_methods for all to authenticated
  using ((select private.is_admin()))
  with check ((select private.is_admin()));
create index if not exists payment_methods_active_sort_idx
  on public.payment_methods(active, sort_order);