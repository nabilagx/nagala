-- NAGALA Early Access commerce schema.
-- Public catalog reads active products; authenticated admins manage products via private admin allowlist.
-- Customers create their own orders; payment proof is shared manually with the admin over WhatsApp.

create table if not exists public.catalog_products (
  id text primary key,
  name text not null,
  category text not null check (category in ('Tryout Online','PDF Latihan','Paket Bundel')),
  description text not null,
  price integer not null check (price >= 0),
  badge text not null default '',
  access text not null,
  featured boolean not null default false,
  active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
alter table public.catalog_products enable row level security;
revoke all on public.catalog_products from anon, authenticated;
grant select on public.catalog_products to anon, authenticated;
create policy "Public can read active catalog products"
  on public.catalog_products for select to anon, authenticated using (active = true);

create table if not exists private.admin_emails (
  email text primary key check (email = lower(email))
);
revoke all on private.admin_emails from public, anon, authenticated;

create or replace function private.is_admin()
returns boolean language sql stable security definer set search_path = ''
as $$
  select exists (
    select 1 from private.admin_emails a
    where a.email = lower(coalesce((select auth.jwt() ->> 'email'), ''))
  );
$$;
revoke all on function private.is_admin() from public, anon;
grant usage on schema private to authenticated;
grant execute on function private.is_admin() to authenticated;

create policy "Admins manage catalog products"
  on public.catalog_products for all to authenticated
  using ((select private.is_admin()))
  with check ((select private.is_admin()));
grant insert, update, delete on public.catalog_products to authenticated;

insert into public.catalog_products (id,name,category,description,price,badge,access,featured,active)
values
('NG-TRY-001','Tryout UTBK 2027 — Paket Perdana','Tryout Online','Simulasi latihan UTBK dengan subtes terstruktur, timer, dan pembahasan yang disiapkan bertahap.',7000,'Bestseller','Akses online 1 tahun setelah redeem',true,true),
('NG-PDF-001','Bank Soal Penalaran Umum','PDF Latihan','Kumpulan latihan penalaran umum untuk membangun ketelitian dan strategi mengerjakan soal.',9000,'PDF digital','Dikirim admin melalui WhatsApp',false,true),
('NG-PDF-002','Latihan Literasi Bahasa','PDF Latihan','Latihan memahami bacaan, menemukan gagasan utama, dan menarik kesimpulan dari teks.',9000,'PDF digital','Dikirim admin melalui WhatsApp',false,true),
('NG-BND-001','Paket Persiapan UTBK','Paket Bundel','Paket gabungan akses tryout online dan materi PDF pilihan untuk persiapan lebih terarah.',19000,'Pilihan Terbaik','Detail akses dikonfirmasi admin',true,true)
on conflict (id) do update set
  name=excluded.name, category=excluded.category, description=excluded.description,
  price=excluded.price, access=excluded.access, active=excluded.active;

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
grant select, insert, update on public.orders to authenticated;

create policy "Customers can read own orders"
  on public.orders for select to authenticated
  using ((select auth.uid()) = user_id);

create policy "Customers can create own pending orders"
  on public.orders for insert to authenticated
  with check (
    (select auth.uid()) = user_id
    and status = 'WAITING_PAYMENT'
    and length(trim(customer_name)) between 2 and 120
    and length(regexp_replace(customer_phone, '[^0-9]', '', 'g')) between 9 and 15
    and exists (
      select 1 from public.catalog_products p
      where p.id = product_id and p.active = true
        and p.price = amount and p.name = product_name
    )
  );

create policy "Admins can read all orders"
  on public.orders for select to authenticated
  using ((select private.is_admin()));

create policy "Admins can update orders"
  on public.orders for update to authenticated
  using ((select private.is_admin()))
  with check ((select private.is_admin()));

create index if not exists orders_user_created_at_idx
  on public.orders(user_id, created_at desc);


-- Multi-product cart and per-product fulfillment.
alter table public.orders alter column amount set default 0;
drop policy if exists "Customers can create own pending orders" on public.orders;
create policy "Customers can create own cart orders"
  on public.orders for insert to authenticated
  with check (
    (select auth.uid()) = user_id
    and status = 'WAITING_PAYMENT'
    and product_id = 'MULTI'
    and product_name = 'Keranjang NAGALA'
    and amount = 0
    and length(trim(customer_name)) between 2 and 120
    and length(regexp_replace(customer_phone, '[^0-9]', '', 'g')) between 9 and 15
  );

create table if not exists public.order_items (
  id uuid primary key default gen_random_uuid(),
  order_id uuid not null references public.orders(id) on delete cascade,
  product_id text not null,
  product_name text not null,
  category text not null check (category in ('Tryout Online','PDF Latihan','Paket Bundel')),
  quantity integer not null default 1 check (quantity between 1 and 20),
  unit_price integer not null check (unit_price >= 0),
  delivery_status text not null default 'PENDING'
    check (delivery_status in ('PENDING','PDF_SENT','ACCESS_ACTIVE','COMPLETED')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
alter table public.order_items enable row level security;
revoke all on public.order_items from anon, authenticated;
grant select, insert, update, delete on public.order_items to authenticated;

create policy "Customers and admins can read order items"
  on public.order_items for select to authenticated
  using (
    exists (
      select 1 from public.orders o
      where o.id = order_id
        and (o.user_id = (select auth.uid()) or (select private.is_admin()))
    )
  );
create policy "Customers can add valid items to own orders"
  on public.order_items for insert to authenticated
  with check (
    delivery_status = 'PENDING'
    and exists (
      select 1 from public.orders o
      where o.id = order_id and o.user_id = (select auth.uid())
        and o.status = 'WAITING_PAYMENT'
    )
    and exists (
      select 1 from public.catalog_products p
      where p.id = product_id and p.active = true
        and p.name = order_items.product_name and p.category = order_items.category
        and p.price = unit_price
    )
  );
create policy "Admins can update order item fulfillment"
  on public.order_items for update to authenticated
  using ((select private.is_admin()))
  with check ((select private.is_admin()));
create policy "Admins can delete order items"
  on public.order_items for delete to authenticated
  using ((select private.is_admin()));

create or replace function private.recalculate_order_total()
returns trigger language plpgsql security definer set search_path = ''
as $$
declare target_order uuid;
begin
  target_order := coalesce(new.order_id, old.order_id);
  update public.orders
  set amount = coalesce((select sum(oi.unit_price * oi.quantity) from public.order_items oi where oi.order_id = target_order),0),
      updated_at = now()
  where id = target_order;
  return coalesce(new, old);
end;
$$;
revoke all on function private.recalculate_order_total() from public, anon, authenticated;
drop trigger if exists recalculate_order_total_after_item_change on public.order_items;
create trigger recalculate_order_total_after_item_change
after insert or update or delete on public.order_items
for each row execute function private.recalculate_order_total();
create index if not exists order_items_order_id_idx on public.order_items(order_id);

-- Human-readable order number for WhatsApp and invoices.
create sequence if not exists private.order_code_seq;
grant usage, select on sequence private.order_code_seq to authenticated;
alter table public.orders add column if not exists order_code text;
update public.orders set order_code = 'NG-' || to_char(created_at, 'YYYY') || '-' || lpad(nextval('private.order_code_seq')::text, 6, '0') where order_code is null;
alter table public.orders alter column order_code set default ('NG-' || to_char(now(), 'YYYY') || '-' || lpad(nextval('private.order_code_seq')::text, 6, '0'));
alter table public.orders alter column order_code set not null;
create unique index if not exists orders_order_code_uidx on public.orders(order_code);


-- Admin-managed payment methods shown dynamically on checkout.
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