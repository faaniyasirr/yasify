alter table orders add column if not exists payment_method text default 'cod';

update products set price = round(price * 280, -3) where price < 100000;

drop function if exists checkout(text, text, text);
drop function if exists checkout(text, text, text, text);

create or replace function checkout(p_name text, p_address text, p_phone text, p_payment text default 'cod')
returns uuid language plpgsql security definer set search_path = public as $$
declare
  v_order uuid;
  v_sub numeric;
  v_total numeric;
begin
  if auth.uid() is null then
    raise exception 'Please sign in to place an order';
  end if;

  if exists (
    select 1 from cart_items c join products p on p.id = c.product_id
    where c.user_id = auth.uid() and c.quantity > p.stock
  ) then
    raise exception 'One or more pieces are no longer available in that quantity';
  end if;

  select sum(p.price * c.quantity) into v_sub
  from cart_items c join products p on p.id = c.product_id
  where c.user_id = auth.uid();

  if v_sub is null then
    raise exception 'Your cart is empty';
  end if;

  v_total := v_sub + round(v_sub * 0.08);

  insert into orders (user_id, total, shipping_name, shipping_address, phone, payment_method)
  values (auth.uid(), v_total, p_name, p_address, p_phone, coalesce(p_payment, 'cod'))
  returning id into v_order;

  insert into order_items (order_id, product_id, quantity, price)
  select v_order, c.product_id, c.quantity, p.price
  from cart_items c join products p on p.id = c.product_id
  where c.user_id = auth.uid();

  update products p set stock = greatest(p.stock - c.quantity, 0)
  from cart_items c
  where c.product_id = p.id and c.user_id = auth.uid();

  delete from cart_items where user_id = auth.uid();

  return v_order;
end $$;

revoke execute on function checkout(text, text, text, text) from public, anon;
grant execute on function checkout(text, text, text, text) to authenticated;

grant usage on schema public to anon, authenticated;
grant select on public.products to anon, authenticated;
grant select, insert, update, delete on public.cart_items to authenticated;
grant select on public.orders to authenticated;
grant select on public.order_items to authenticated;
