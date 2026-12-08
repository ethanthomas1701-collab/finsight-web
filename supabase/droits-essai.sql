-- À coller une fois dans le SQL Editor pour la table d'essai déjà créée.
revoke all on public.essai_acces from anon, authenticated;
grant select on public.essai_acces to authenticated;

-- Résultat attendu : une seule ligne, authenticated / SELECT.
select grantee, privilege_type from information_schema.role_table_grants
where table_schema = 'public' and table_name = 'essai_acces' and grantee in ('anon', 'authenticated');
