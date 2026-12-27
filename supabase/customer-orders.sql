-- Lagnon Shopping : comptes clients et suivi des commandes
-- À exécuter dans Supabase > SQL Editor après admin-access.sql.

create table if not exists public.orders (
  id uuid primary key default gen_random_uuid(),
  order_number text not null unique,
  user_id uuid not null references auth.users(id) on delete cascade,
  customer_name text not null,
  customer_phone text not null,
  delivery_address text not null,
  total numeric(12,2) not null check (total >= 0),
  status text not null default 'pending'
    check (status in ('pending','confirmed','preparing','shipped','delivered','cancelled')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.order_items (
  id uuid primary key default gen_random_uuid(),
  order_id uuid not null references public.orders(id) on delete cascade,
  product_id uuid,
  product_name text not null,
  unit_price numeric(12,2) not null check (unit_price >= 0),
  quantity integer not null check (quantity > 0),
  image_url text
);

-- Aligne product_id sur public.produits.id (UUID dans le projet Lagnon).
-- Les anciennes références non-UUID sont mises à NULL ; les noms/prix des lignes restent conservés.
do $
begin
  if exists (
    select 1
    from information_schema.columns
    where table_schema = 'public'
      and table_name = 'order_items'
      and column_name = 'product_id'
      and data_type <> 'uuid'
  ) then
    alter table public.order_items
      alter column product_id type uuid
      using (
        case
          when product_id is null then null
          when product_id::text ~* '^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}

alter table public.orders enable row level security;
alter table public.order_items enable row level security;

drop policy if exists "Customers read own orders" on public.orders;
create policy "Customers read own orders"
on public.orders for select to authenticated
using (user_id = auth.uid() or public.is_lagnon_admin());

drop policy if exists "Admins manage orders" on public.orders;
create policy "Admins manage orders"
on public.orders for all to authenticated
using (public.is_lagnon_admin())
with check (public.is_lagnon_admin());

drop policy if exists "Customers read own order items" on public.order_items;
create policy "Customers read own order items"
on public.order_items for select to authenticated
using (
  exists (
    select 1 from public.orders o
    where o.id = order_items.order_id
      and (o.user_id = auth.uid() or public.is_lagnon_admin())
  )
);

drop policy if exists "Admins manage order items" on public.order_items;
create policy "Admins manage order items"
on public.order_items for all to authenticated
using (public.is_lagnon_admin())
with check (public.is_lagnon_admin());

create or replace function public.create_lagnon_order(
  p_customer_name text,
  p_customer_phone text,
  p_delivery_address text,
  p_items jsonb
)
returns table(order_id uuid, order_number text, order_total numeric)
language plpgsql
security definer
set search_path = public, auth
as $$
declare
  v_user_id uuid := auth.uid();
  v_order_id uuid;
  v_order_number text;
  v_total numeric(12,2) := 0;
  v_item jsonb;
  v_product public.produits%rowtype;
  v_qty integer;
begin
  if v_user_id is null then
    raise exception 'Connecte-toi à ton compte client avant de commander.';
  end if;
  if length(trim(coalesce(p_customer_name,''))) < 2
     or length(trim(coalesce(p_customer_phone,''))) < 6
     or length(trim(coalesce(p_delivery_address,''))) < 4 then
    raise exception 'Renseigne ton nom, ton téléphone et ton adresse de livraison.';
  end if;
  if jsonb_typeof(p_items) <> 'array' or jsonb_array_length(p_items) = 0 then
    raise exception 'Le panier est vide.';
  end if;

  for v_item in select value from jsonb_array_elements(p_items)
  loop
    v_qty := (v_item->>'quantity')::integer;
    if v_qty < 1 then raise exception 'Quantité invalide.'; end if;
    select * into v_product
    from public.produits
    where id = (v_item->>'product_id')::uuid
      and actif = true;
    if not found then raise exception 'Un produit du panier n’est plus disponible.'; end if;
    if v_product.stock < v_qty then
      raise exception 'Stock insuffisant pour : %', v_product.nom;
    end if;
    v_total := v_total + v_product.prix * v_qty;
  end loop;

  v_order_id := gen_random_uuid();
  v_order_number := 'LAG-' || upper(substr(replace(v_order_id::text,'-',''),1,10));

  insert into public.orders (
    id, order_number, user_id, customer_name, customer_phone,
    delivery_address, total
  ) values (
    v_order_id, v_order_number, v_user_id, trim(p_customer_name),
    trim(p_customer_phone), trim(p_delivery_address), v_total
  );

  for v_item in select value from jsonb_array_elements(p_items)
  loop
    v_qty := (v_item->>'quantity')::integer;
    select * into v_product
    from public.produits
    where id = (v_item->>'product_id')::bigint
      and actif = true;
    insert into public.order_items (
      order_id, product_id, product_name, unit_price, quantity, image_url
    ) values (
      v_order_id, v_product.id, v_product.nom, v_product.prix,
      v_qty, v_product.image_url
    );
  end loop;

  return query select v_order_id, v_order_number, v_total;
end;
$$;

revoke all on function public.create_lagnon_order(text,text,text,jsonb) from public;
grant execute on function public.create_lagnon_order(text,text,text,jsonb) to authenticated;

-- Retourne les administrateurs autorisés sans exposer auth.users au navigateur.
create or replace function public.list_lagnon_admins()
returns table(email text, created_at timestamptz)
language sql
stable
security definer
set search_path = public, auth
as $$
  select u.email::text, a.created_at
  from public.admin_users a
  join auth.users u on u.id = a.user_id
  where public.is_lagnon_admin()
  order by a.created_at asc;
$$;

revoke all on function public.list_lagnon_admins() from public;
grant execute on function public.list_lagnon_admins() to authenticated;

            then product_id::text::uuid
          else null
        end
      );
  end if;
end;
$;

alter table public.orders enable row level security;
alter table public.order_items enable row level security;

drop policy if exists "Customers read own orders" on public.orders;
create policy "Customers read own orders"
on public.orders for select to authenticated
using (user_id = auth.uid() or public.is_lagnon_admin());

drop policy if exists "Admins manage orders" on public.orders;
create policy "Admins manage orders"
on public.orders for all to authenticated
using (public.is_lagnon_admin())
with check (public.is_lagnon_admin());

drop policy if exists "Customers read own order items" on public.order_items;
create policy "Customers read own order items"
on public.order_items for select to authenticated
using (
  exists (
    select 1 from public.orders o
    where o.id = order_items.order_id
      and (o.user_id = auth.uid() or public.is_lagnon_admin())
  )
);

drop policy if exists "Admins manage order items" on public.order_items;
create policy "Admins manage order items"
on public.order_items for all to authenticated
using (public.is_lagnon_admin())
with check (public.is_lagnon_admin());

create or replace function public.create_lagnon_order(
  p_customer_name text,
  p_customer_phone text,
  p_delivery_address text,
  p_items jsonb
)
returns table(order_id uuid, order_number text, order_total numeric)
language plpgsql
security definer
set search_path = public, auth
as $$
declare
  v_user_id uuid := auth.uid();
  v_order_id uuid;
  v_order_number text;
  v_total numeric(12,2) := 0;
  v_item jsonb;
  v_product public.produits%rowtype;
  v_qty integer;
begin
  if v_user_id is null then
    raise exception 'Connecte-toi à ton compte client avant de commander.';
  end if;
  if length(trim(coalesce(p_customer_name,''))) < 2
     or length(trim(coalesce(p_customer_phone,''))) < 6
     or length(trim(coalesce(p_delivery_address,''))) < 4 then
    raise exception 'Renseigne ton nom, ton téléphone et ton adresse de livraison.';
  end if;
  if jsonb_typeof(p_items) <> 'array' or jsonb_array_length(p_items) = 0 then
    raise exception 'Le panier est vide.';
  end if;

  for v_item in select value from jsonb_array_elements(p_items)
  loop
    v_qty := (v_item->>'quantity')::integer;
    if v_qty < 1 then raise exception 'Quantité invalide.'; end if;
    select * into v_product
    from public.produits
    where id = (v_item->>'product_id')::bigint
      and actif = true;
    if not found then raise exception 'Un produit du panier n’est plus disponible.'; end if;
    if v_product.stock < v_qty then
      raise exception 'Stock insuffisant pour : %', v_product.nom;
    end if;
    v_total := v_total + v_product.prix * v_qty;
  end loop;

  v_order_id := gen_random_uuid();
  v_order_number := 'LAG-' || upper(substr(replace(v_order_id::text,'-',''),1,10));

  insert into public.orders (
    id, order_number, user_id, customer_name, customer_phone,
    delivery_address, total
  ) values (
    v_order_id, v_order_number, v_user_id, trim(p_customer_name),
    trim(p_customer_phone), trim(p_delivery_address), v_total
  );

  for v_item in select value from jsonb_array_elements(p_items)
  loop
    v_qty := (v_item->>'quantity')::integer;
    select * into v_product
    from public.produits
    where id = (v_item->>'product_id')::bigint
      and actif = true;
    insert into public.order_items (
      order_id, product_id, product_name, unit_price, quantity, image_url
    ) values (
      v_order_id, v_product.id, v_product.nom, v_product.prix,
      v_qty, v_product.image_url
    );
  end loop;

  return query select v_order_id, v_order_number, v_total;
end;
$$;

revoke all on function public.create_lagnon_order(text,text,text,jsonb) from public;
grant execute on function public.create_lagnon_order(text,text,text,jsonb) to authenticated;

-- Retourne les administrateurs autorisés sans exposer auth.users au navigateur.
create or replace function public.list_lagnon_admins()
returns table(email text, created_at timestamptz)
language sql
stable
security definer
set search_path = public, auth
as $$
  select u.email::text, a.created_at
  from public.admin_users a
  join auth.users u on u.id = a.user_id
  where public.is_lagnon_admin()
  order by a.created_at asc;
$$;

revoke all on function public.list_lagnon_admins() from public;
grant execute on function public.list_lagnon_admins() to authenticated;
