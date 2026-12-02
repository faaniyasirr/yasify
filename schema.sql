drop function if exists checkout(text, text, text);
drop function if exists checkout(text, text, text, text);
drop table if exists order_items, cart_items, orders, products cascade;

create table products (
  id text primary key,
  name text not null,
  category text not null,
  era text,
  price numeric(10,2) not null,
  image_url text,
  image_alt text,
  stock int not null default 0,
  sort_order int not null default 0,
  created_at timestamptz default now()
);

create table cart_items (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade default auth.uid(),
  product_id text not null references products(id) on delete cascade,
  quantity int not null default 1 check (quantity > 0),
  created_at timestamptz default now(),
  unique (user_id, product_id)
);

create table orders (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references auth.users(id) default auth.uid(),
  total numeric(10,2) not null,
  status text default 'pending',
  shipping_name text,
  shipping_address text,
  phone text,
  payment_method text default 'cod',
  created_at timestamptz default now()
);

create table order_items (
  id uuid primary key default gen_random_uuid(),
  order_id uuid references orders(id) on delete cascade,
  product_id text references products(id),
  quantity int not null,
  price numeric(10,2) not null
);

alter table products enable row level security;
alter table cart_items enable row level security;
alter table orders enable row level security;
alter table order_items enable row level security;

create policy "anyone reads products" on products for select using (true);

create policy "own cart" on cart_items for all to authenticated
  using (user_id = auth.uid()) with check (user_id = auth.uid());

create policy "own orders" on orders for select to authenticated
  using (user_id = auth.uid());

create policy "own order items" on order_items for select to authenticated
  using (exists (select 1 from orders o where o.id = order_id and o.user_id = auth.uid()));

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

insert into products (id, name, category, era, price, image_url, image_alt, stock, sort_order) values
('heritage-chronograph','Heritage Chronograph','watches','Circa 1964 · 18k gold',1918000,'/images/products/heritage-chronograph.png','Gold chronograph wristwatch with a cream dial and brown leather strap',3,1),
('engraved-pocket-watch','Engraved Hunter Pocket Watch','watches','Circa 1908 · Gold fill',672000,'/images/products/engraved-pocket-watch.png','Open engraved gold pocket watch with a white enamel dial and chain',2,2),
('art-deco-tank-watch','Art Deco Dress Watch','watches','Circa 1931 · 14k gold',1176000,'/images/products/art-deco-tank-watch.png','Rectangular gold dress watch with Roman numerals and a burgundy strap',2,3),
('baroque-pearl-necklace','Baroque Pearl Strand','jewelry','Circa 1950 · Akoya pearls',882000,'/images/products/baroque-pearl-necklace.png','Baroque pearl necklace with an antique gold clasp',4,4),
('garnet-signet-ring','Garnet Signet Ring','jewelry','Victorian · 18k gold',470000,'/images/products/garnet-signet-ring.png','Gold signet ring set with a deep red garnet',5,5),
('emerald-deco-brooch','Emerald Deco Brooch','jewelry','Circa 1925 · Emerald & pearl',826000,'/images/products/emerald-deco-brooch.png','Art Deco gold brooch with a central emerald and seed pearls',3,6),
('leather-steamer-trunk','Brass-Cornered Valise','luggage','Circa 1938 · Bridle leather',1092000,'/images/products/leather-steamer-trunk.png','Burgundy leather travel case with brass corners and clasps',2,7),
('weekender-duffel','Cognac Weekender','luggage','Circa 1962 · Full-grain leather',518000,'/images/products/weekender-duffel.png','Cognac leather duffel bag with brass buckles',4,8),
('silk-carre-scarf','Equestrian Silk Carré','fashion','Circa 1972 · Twill silk',179000,'/images/products/silk-carre-scarf.png','Folded silk scarf with an equestrian print in burgundy and gold',8,9),
('structured-top-handle-bag','Top-Handle Kelly Bag','fashion','Circa 1968 · Calfskin',770000,'/images/products/structured-top-handle-bag.png','Espresso leather top-handle bag with a gold turn-lock clasp',3,10),
('brass-candlestick-pair','Brass Candlestick Pair','home','Georgian · Solid brass',146000,'/images/products/brass-candlestick-pair.png','Pair of polished brass candlesticks with cream taper candles',5,11),
('crystal-decanter','Cut Crystal Decanter','home','Circa 1920 · Lead crystal',218000,'/images/products/crystal-decanter.png','Cut crystal decanter with amber liquid on a brass tray',4,12);
