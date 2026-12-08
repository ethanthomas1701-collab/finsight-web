-- Table d'essai : chaque utilisateur ne lit que ses propres lignes.
create table public.essai_acces (
  id int primary key,
  user_id uuid not null references auth.users(id) on delete cascade,
  secret text not null
);
alter table public.essai_acces enable row level security;
-- Modèle pour toute nouvelle table : retirer les droits par défaut, puis n'accorder que le nécessaire.
revoke all on public.essai_acces from anon, authenticated;
grant select on public.essai_acces to authenticated;
create policy "lecture de ses lignes" on public.essai_acces
  for select to authenticated using ((select auth.uid()) = user_id);

-- Remplacer ID_DE_A par l'identifiant de l'utilisateur A (Authentication > Users).
insert into public.essai_acces values (1, 'ID_DE_A', 'visible par A seulement');
