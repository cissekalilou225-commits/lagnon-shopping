-- Lagnon Shopping : prix d'achat et calcul des marges
-- À exécuter une seule fois dans Supabase > SQL Editor.
-- Les anciennes lignes de commande gardent purchase_price = NULL :
-- leur bénéfice historique ne peut pas être reconstitué automatiquement.

alter table public.produits
  add column if not exists prix_achat numeric(12,2) not null default 0;

alter table public.order_items
  add column if not exists purchase_price numeric(12,2);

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
    where id = (v_item->>'product_id')::uuid
      and actif = true;
    insert into public.order_items (
      order_id, product_id, product_name, unit_price, purchase_price, quantity, image_url
    ) values (
      v_order_id, v_product.id, v_product.nom, v_product.prix,
      v_product.prix_achat, v_qty, v_product.image_url
    );
  end loop;

  return query select v_order_id, v_order_number, v_total;
end;
$$;

revoke all on function public.create_lagnon_order(text,text,text,jsonb) from public;
grant execute on function public.create_lagnon_order(text,text,text,jsonb) to authenticated;
