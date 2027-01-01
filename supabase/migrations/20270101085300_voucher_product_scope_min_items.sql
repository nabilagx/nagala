alter table public.vouchers add column if not exists min_items integer not null default 1;
alter table public.vouchers drop constraint if exists vouchers_min_items_check;
alter table public.vouchers add constraint vouchers_min_items_check check (min_items >= 1);

create table if not exists public.voucher_products (
  voucher_id uuid not null references public.vouchers(id) on delete cascade,
  product_id text not null references public.catalog_products(id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (voucher_id, product_id)
);
alter table public.voucher_products enable row level security;
drop policy if exists "Admins manage voucher products" on public.voucher_products;
create policy "Admins manage voucher products" on public.voucher_products
for all to authenticated using ((select private.is_admin()))
with check ((select private.is_admin()));
grant select, insert, update, delete on public.voucher_products to authenticated;

create or replace function public.preview_voucher_discount(p_code text,p_items jsonb)
returns jsonb language plpgsql security definer set search_path = '' as $$
declare
 v public.vouchers%rowtype; v_subtotal integer:=0; v_eligible_total integer:=0;
 v_item_count integer:=0; v_discount integer:=0; v_product_id text; v_qty integer;
 v_price integer; v_has_scope boolean; v_item record;
begin
 if auth.uid() is null then raise exception 'Silakan login terlebih dahulu.'; end if;
 if jsonb_typeof(p_items)<>'array' or jsonb_array_length(p_items)=0 then raise exception 'Keranjang masih kosong.'; end if;
 select * into v from public.vouchers where code=upper(trim(coalesce(p_code,''))) and active=true;
 if not found then raise exception 'Kode voucher tidak ditemukan atau tidak aktif.'; end if;
 if now()<v.starts_at or (v.expires_at is not null and now()>=v.expires_at) then raise exception 'Voucher belum berlaku atau sudah kedaluwarsa.'; end if;
 if v.usage_limit is not null and v.usage_count>=v.usage_limit then raise exception 'Kuota voucher sudah habis.'; end if;
 select exists(select 1 from public.voucher_products where voucher_id=v.id) into v_has_scope;
 for v_item in select value from jsonb_array_elements(p_items) loop
   v_product_id:=v_item.value->>'product_id'; v_qty:=(v_item.value->>'quantity')::integer;
   if v_qty<1 or v_qty>20 then raise exception 'Jumlah produk tidak valid.'; end if;
   select price into v_price from public.catalog_products where id=v_product_id and active=true;
   if not found then raise exception 'Produk tidak tersedia.'; end if;
   v_subtotal:=v_subtotal+v_price*v_qty;
   if not v_has_scope or exists(select 1 from public.voucher_products where voucher_id=v.id and product_id=v_product_id) then
     v_eligible_total:=v_eligible_total+v_price*v_qty; v_item_count:=v_item_count+v_qty;
   end if;
 end loop;
 if v_item_count<v.min_items then raise exception 'Minimal pembelian voucher adalah % item yang memenuhi syarat.',v.min_items; end if;
 if v_eligible_total<v.min_purchase then raise exception 'Minimum belanja produk yang memenuhi syarat belum terpenuhi.'; end if;
 if v.discount_type='PERCENT' then
   v_discount:=floor(v_eligible_total*v.discount_value/100.0);
   if v.max_discount is not null then v_discount:=least(v_discount,v.max_discount); end if;
 else v_discount:=least(v_eligible_total,v.discount_value); end if;
 return jsonb_build_object('code',v.code,'discount',v_discount,'total',greatest(0,v_subtotal-v_discount),'subtotal',v_subtotal,'eligible_subtotal',v_eligible_total,'eligible_item_count',v_item_count,'min_items',v.min_items,'discount_type',v.discount_type,'discount_value',v.discount_value);
end; $$;

create or replace function public.create_order_with_voucher(p_customer_name text,p_customer_phone text,p_items jsonb,p_voucher_code text default null)
returns jsonb language plpgsql security definer set search_path = '' as $$
declare
 v_user_id uuid:=auth.uid(); v_order_id uuid; v_order_code text; v_subtotal integer:=0;
 v_eligible_total integer:=0; v_discount integer:=0; v_total integer:=0;
 v_code text:=upper(trim(coalesce(p_voucher_code,''))); v_voucher public.vouchers%rowtype;
 v_item record; v_product public.catalog_products%rowtype; v_qty integer;
 v_item_count integer:=0; v_has_scope boolean:=false;
begin
 if v_user_id is null then raise exception 'Silakan login terlebih dahulu.'; end if;
 if length(trim(coalesce(p_customer_name,''))) not between 2 and 120 then raise exception 'Nama pelanggan tidak valid.'; end if;
 if length(regexp_replace(coalesce(p_customer_phone,''),'[^0-9]','','g')) not between 9 and 15 then raise exception 'Nomor WhatsApp tidak valid.'; end if;
 if jsonb_typeof(p_items)<>'array' or jsonb_array_length(p_items)=0 then raise exception 'Keranjang masih kosong.'; end if;
 for v_item in select value from jsonb_array_elements(p_items) loop
   select * into v_product from public.catalog_products where id=v_item.value->>'product_id' and active=true;
   if not found then raise exception 'Produk tidak tersedia: %',v_item.value->>'product_id'; end if;
   v_qty:=(v_item.value->>'quantity')::integer;
   if v_qty<1 or v_qty>20 then raise exception 'Jumlah produk tidak valid.'; end if;
   v_subtotal:=v_subtotal+v_product.price*v_qty;
 end loop;
 if v_code<>'' then
   select * into v_voucher from public.vouchers where code=v_code and active=true for update;
   if not found then raise exception 'Kode voucher tidak ditemukan atau tidak aktif.'; end if;
   if now()<v_voucher.starts_at or (v_voucher.expires_at is not null and now()>=v_voucher.expires_at) then raise exception 'Voucher belum berlaku atau sudah kedaluwarsa.'; end if;
   if v_voucher.usage_limit is not null and v_voucher.usage_count>=v_voucher.usage_limit then raise exception 'Kuota voucher sudah habis.'; end if;
   select exists(select 1 from public.voucher_products where voucher_id=v_voucher.id) into v_has_scope;
   for v_item in select value from jsonb_array_elements(p_items) loop
     v_qty:=(v_item.value->>'quantity')::integer;
     select * into v_product from public.catalog_products where id=v_item.value->>'product_id' and active=true;
     if not v_has_scope or exists(select 1 from public.voucher_products where voucher_id=v_voucher.id and product_id=v_product.id) then
       v_eligible_total:=v_eligible_total+v_product.price*v_qty; v_item_count:=v_item_count+v_qty;
     end if;
   end loop;
   if v_item_count<v_voucher.min_items then raise exception 'Minimal pembelian voucher adalah % item yang memenuhi syarat.',v_voucher.min_items; end if;
   if v_eligible_total<v_voucher.min_purchase then raise exception 'Minimum belanja produk yang memenuhi syarat belum terpenuhi.'; end if;
   if v_voucher.discount_type='PERCENT' then
     v_discount:=floor(v_eligible_total*v_voucher.discount_value/100.0);
     if v_voucher.max_discount is not null then v_discount:=least(v_discount,v_voucher.max_discount); end if;
   else v_discount:=least(v_eligible_total,v_voucher.discount_value); end if;
   update public.vouchers set usage_count=usage_count+1,updated_at=now() where id=v_voucher.id;
 end if;
 v_total:=greatest(0,v_subtotal-v_discount);
 insert into public.orders(user_id,product_id,product_name,customer_name,customer_phone,amount,status,subtotal_amount,discount_amount,voucher_code)
 values(v_user_id,'MULTI','Keranjang NAGALA',trim(p_customer_name),regexp_replace(p_customer_phone,'[^0-9]','','g'),v_total,'WAITING_PAYMENT',v_subtotal,v_discount,nullif(v_code,'')) returning id,order_code into v_order_id,v_order_code;
 for v_item in select value from jsonb_array_elements(p_items) loop
   select * into v_product from public.catalog_products where id=v_item.value->>'product_id' and active=true;
   v_qty:=(v_item.value->>'quantity')::integer;
   insert into public.order_items(order_id,product_id,product_name,category,quantity,unit_price,delivery_status,delivery_type)
   values(v_order_id,v_product.id,v_product.name,v_product.category,v_qty,v_product.price,'PENDING',v_product.delivery_type);
 end loop;
 return jsonb_build_object('id',v_order_id,'order_code',v_order_code,'subtotal',v_subtotal,'eligible_subtotal',v_eligible_total,'discount',v_discount,'total',v_total,'voucher_code',nullif(v_code,''));
end; $$;

create or replace function public.get_catalog_voucher_promotions()
returns table(product_id text,code text,discount_type text,discount_value integer,max_discount integer,usage_remaining integer)
language sql stable security definer set search_path = '' as $$
 select vp.product_id,v.code,v.discount_type,v.discount_value,v.max_discount,
        case when v.usage_limit is null then null else greatest(0,v.usage_limit-v.usage_count) end
 from public.vouchers v
 join public.voucher_products vp on vp.voucher_id=v.id
 where v.active=true and now()>=v.starts_at
   and (v.expires_at is null or now()<v.expires_at)
   and (v.usage_limit is null or v.usage_count<v.usage_limit)
 order by v.discount_value desc;
$$;
revoke all on function public.preview_voucher_discount(text,jsonb) from public,anon;
grant execute on function public.preview_voucher_discount(text,jsonb) to authenticated;
revoke all on function public.create_order_with_voucher(text,text,jsonb,text) from public,anon;
grant execute on function public.create_order_with_voucher(text,text,jsonb,text) to authenticated;
revoke all on function public.get_catalog_voucher_promotions() from public,anon;
grant execute on function public.get_catalog_voucher_promotions() to anon,authenticated;
