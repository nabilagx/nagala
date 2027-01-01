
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

create sequence if not exists private.order_code_seq;
grant usage, select on sequence private.order_code_seq to authenticated;
alter table public.orders add column if not exists order_code text;
update public.orders
set order_code = 'NG-' || to_char(created_at, 'YYYY') || '-' || lpad(nextval('private.order_code_seq')::text, 6, '0')
where order_code is null;
alter table public.orders alter column order_code set default (
  'NG-' || to_char(now(), 'YYYY') || '-' || lpad(nextval('private.order_code_seq')::text, 6, '0')
);
alter table public.orders alter column order_code set not null;
create unique index if not exists orders_order_code_uidx on public.orders(order_code);
