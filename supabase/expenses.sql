-- Lagnon Shopping : suivi des dépenses de la boutique
-- À exécuter une seule fois dans Supabase > SQL Editor.

create table if not exists public.depenses (
  id uuid primary key default gen_random_uuid(),
  libelle text not null,
  categorie text not null default 'Autre',
  montant numeric(12,2) not null check (montant > 0),
  date_depense date not null default current_date,
  note text,
  created_at timestamptz not null default now()
);

alter table public.depenses enable row level security;

drop policy if exists "Admins gerent les depenses Lagnon" on public.depenses;
create policy "Admins gerent les depenses Lagnon"
on public.depenses
for all
to authenticated
using (public.is_lagnon_admin())
with check (public.is_lagnon_admin());

grant select, insert, update, delete on public.depenses to authenticated;
