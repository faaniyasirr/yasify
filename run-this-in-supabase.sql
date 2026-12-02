-- Run once in Supabase → SQL Editor

create table if not exists admins (email text primary key);
alter table admins enable row level security;  -- no policies = nobody can read it directly

-- 👉 put YOUR login email here
insert into admins (email) values ('princeyasir2k20@gmail.com') on conflict do nothing;

create or replace function is_admin() returns boolean
language sql security definer stable set search_path = public as $$
  select exists (select 1 from admins where lower(email) = lower(auth.jwt() ->> 'email'));
$$;
grant execute on function is_admin() to authenticated;

-- products: admin can add / edit / delete
grant insert, update, delete on public.products to authenticated;
create policy "admin insert products" on products for insert to authenticated with check (is_admin());
create policy "admin update products" on products for update to authenticated using (is_admin()) with check (is_admin());
create policy "admin delete products" on products for delete to authenticated using (is_admin());

-- orders: admin can see all and change status
grant update on public.orders to authenticated;
create policy "admin read orders" on orders for select to authenticated using (is_admin());
create policy "admin update orders" on orders for update to authenticated using (is_admin()) with check (is_admin());
create policy "admin read order items" on order_items for select to authenticated using (is_admin());

-- Run after admin.sql

-- 1) Restock when an order is cancelled (and re-deduct if un-cancelled)
create or replace function restock_on_cancel() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  if new.status = 'cancelled' and old.status <> 'cancelled' then
    update products p set stock = p.stock + oi.quantity
    from order_items oi where oi.order_id = new.id and oi.product_id = p.id;
  elsif old.status = 'cancelled' and new.status <> 'cancelled' then
    update products p set stock = greatest(p.stock - oi.quantity, 0)
    from order_items oi where oi.order_id = new.id and oi.product_id = p.id;
  end if;
  return new;
end $$;

drop trigger if exists orders_restock on orders;
create trigger orders_restock after update of status on orders
  for each row execute function restock_on_cancel();

-- 2) Image upload bucket (public read, admin-only write)
insert into storage.buckets (id, name, public) values ('product-images', 'product-images', true)
  on conflict (id) do nothing;

create policy "admin upload product images" on storage.objects for insert to authenticated
  with check (bucket_id = 'product-images' and public.is_admin());
create policy "admin update product images" on storage.objects for update to authenticated
  using (bucket_id = 'product-images' and public.is_admin());
create policy "admin delete product images" on storage.objects for delete to authenticated
  using (bucket_id = 'product-images' and public.is_admin());
