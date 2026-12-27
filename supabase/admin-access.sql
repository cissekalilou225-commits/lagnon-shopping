-- Lagnon Shopping : accès administrateurs
-- À exécuter une seule fois dans Supabase > SQL Editor.
-- Les deux comptes doivent d'abord exister dans Authentication > Users.

create table if not exists public.admin_users (
  user_id uuid primary key references auth.users(id) on delete cascade,
  created_at timestamptz not null default now()
);

alter table public.admin_users enable row level security;

create or replace function public.is_lagnon_admin()
returns boolean
language sql
stable
security definer
set search_path = public, auth
as $$
  select exists (
    select 1
    from public.admin_users au
    where au.user_id = auth.uid()
  );
$$;

revoke all on function public.is_lagnon_admin() from public;
grant execute on function public.is_lagnon_admin() to authenticated;

drop policy if exists "Admins can read admin list" on public.admin_users;
create policy "Admins can read admin list"
on public.admin_users for select
to authenticated
using (public.is_lagnon_admin());

-- Bootstrap : ajoute les deux adresses si leurs comptes Supabase existent déjà.
insert into public.admin_users (user_id)
select id
from auth.users
where lower(email) in ('cissekalilou225@gmail.com', 'lagnon19@gmail.com')
on conflict (user_id) do nothing;

-- Seuls les administrateurs existants peuvent promouvoir un compte existant.
create or replace function public.add_lagnon_admin(p_email text)
returns void
language plpgsql
security definer
set search_path = public, auth
as $$
declare
  target_id uuid;
begin
  if not public.is_lagnon_admin() then
    raise exception 'Accès réservé aux administrateurs.';
  end if;

  select id into target_id
  from auth.users
  where lower(email) = lower(trim(p_email))
  limit 1;

  if target_id is null then
    raise exception 'Aucun compte client trouvé avec cette adresse. La personne doit d’abord créer son compte.';
  end if;

  insert into public.admin_users (user_id)
  values (target_id)
  on conflict (user_id) do nothing;
end;
$$;

-- Seuls les administrateurs existants peuvent retirer un administrateur.
-- Le dernier administrateur ne peut pas être supprimé.
create or replace function public.remove_lagnon_admin(p_email text)
returns void
language plpgsql
security definer
set search_path = public, auth
as $$
declare
  target_id uuid;
  admin_count integer;
begin
  if not public.is_lagnon_admin() then
    raise exception 'Accès réservé aux administrateurs.';
  end if;

  select id into target_id
  from auth.users
  where lower(email) = lower(trim(p_email))
  limit 1;

  if target_id is null then
    raise exception 'Compte introuvable.';
  end if;

  select count(*) into admin_count from public.admin_users;
  if admin_count <= 1 then
    raise exception 'Impossible de retirer le dernier administrateur.';
  end if;

  if target_id = auth.uid() then
    raise exception 'Tu ne peux pas retirer ton propre accès.';
  end if;

  delete from public.admin_users where user_id = target_id;
end;
$$;

revoke all on function public.add_lagnon_admin(text) from public;
revoke all on function public.remove_lagnon_admin(text) from public;
grant execute on function public.add_lagnon_admin(text) to authenticated;
grant execute on function public.remove_lagnon_admin(text) to authenticated;

-- Remplace les anciennes politiques de produits afin qu'une ancienne
-- règle permissive ne donne pas encore des droits d'écriture aux visiteurs.
do $$
declare
  policy_row record;
begin
  for policy_row in
    select policyname
    from pg_policies
    where schemaname = 'public' and tablename = 'produits'
  loop
    execute format('drop policy %I on public.produits', policy_row.policyname);
  end loop;
end;
$$;

create policy "Public can read active products"
on public.produits
for select
to anon, authenticated
using (actif = true);

create policy "Lagnon admins manage all products"
on public.produits
for all
to authenticated
using (public.is_lagnon_admin())
with check (public.is_lagnon_admin());


-- Protection renforcée : les administrateurs du site ne peuvent ni
-- consulter la liste des autres administrateurs, ni en ajouter/retirer.
drop policy if exists "Admins can read admin list" on public.admin_users;
revoke all on table public.admin_users from anon, authenticated;
revoke all on function public.add_lagnon_admin(text) from anon, authenticated;
revoke all on function public.remove_lagnon_admin(text) from anon, authenticated;

-- Bloque aussi l'ancienne fonction de lecture de la liste des administrateurs.
revoke all on function public.list_lagnon_admins() from public, anon, authenticated;
