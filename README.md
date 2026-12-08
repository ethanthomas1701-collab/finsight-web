# FinSight web

Site FinSight : Next.js sur Cloudflare Workers (OpenNext), connexion et données avec Supabase.

## Installation

```powershell
npm install
copy .env.exemple .env.local        # URL et clé publiable Supabase
copy .env.essai.exemple .env.essai  # deux comptes d'essai, pour les tests d'accès
npm run dev
```

## Secrets

OpenNext copie les fichiers `.env*` du site dans ce qui est publié. `.env.local` ne contient donc
que des variables `NEXT_PUBLIC_`. Un secret va dans `.dev.vars` en local et se déclare en ligne avec
`npx wrangler secret put NOM`. `npm run deploy` s'arrête si une autre variable allait partir.

## Base de données

- `supabase/essai.sql` crée la table d'essai (SQL Editor de Supabase).
- Toute nouvelle table : `revoke all ... from anon, authenticated`, puis `grant` explicite,
  RLS activée et règles d'accès.

## Vérifications

| Commande | Rôle |
|---|---|
| `npm test` | tous les tests (les essais d'accès sont ignorés sans `.env.local` et `.env.essai`) |
| `npm run test:rls` | essais d'accès réels sur Supabase ; échoue si l'environnement manque |
| `npm run lint` | analyse du code |
| `npm run preview` | construction et essai local dans l'environnement Cloudflare |
| `npm run deploy` | construction, contrôle des variables et mise en ligne |
