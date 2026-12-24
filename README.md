# FinSight AI, le site

Comprendre une entreprise cotée à partir de ses comptes publiés. 40 sociétés (6 américaines,
34 du CAC 40), cinq exercices, des signaux de risque expliqués et un comparateur.

**En ligne : <https://finsight-web.finsight-labs.workers.dev>**

> Projet personnel d'Ethan Thomas, préparé pour une alternance en data engineering et IA.
> Les indicateurs ne sont pas un conseil en investissement.

![Page d'accueil](docs/captures/accueil.png)

## Le problème

Les rapports annuels sont publics, mais longs et écrits pour des spécialistes. Les comptes
américains (SEC, US GAAP) et français (AMF, IFRS) n'ont pas les mêmes noms de postes. FinSight les
ramène à un même petit jeu d'indicateurs, et renvoie à la source.

## Ce que fait le site

- **Fiche par entreprise** : comptes sur cinq exercices, évolution, cours en bourse, lien vers les
  dépôts officiels.
- **Sept signaux de risque** à seuils publics. Une donnée absente donne « non évaluable », jamais
  « pas de risque ». Aucune note globale.
- **Comparateur** : synthèse, courbes en base 100, barres par exercice, signaux côte à côte.
- **Compte** (Supabase) pour l'export CSV.
- **Contrôles de qualité** affichés sur la fiche : ils signalent, ils ne corrigent pas.

![Fiche entreprise](docs/captures/fiche.png)
![Comparateur](docs/captures/comparateur.png)

## Architecture

```mermaid
flowchart LR
  SEC[SEC EDGAR] --> P
  AMF[AMF, rapports ESEF] --> P
  P["finsight-ai (Python)<br>bronze, silver, gold, qualité"] -->|CSV| I[importer-donnees.mjs]
  I --> J[(JSON versionné)]
  Y[Yahoo Finance] -->|GitHub Actions, soirs de semaine| J
  J --> N[Next.js]
  N --> W[Cloudflare Workers]
  W <--> S[(Supabase : comptes)]
```

Le pipeline de données est dans un dépôt séparé :
[finsight-ai](https://github.com/ethanthomas1701-collab/finsight-ai).

## Choix techniques

- **Données en JSON dans le dépôt** : 40 fiches qui changent peu. Pas de base à interroger pour
  lire une page, et chaque mise à jour se relit dans l'historique Git.
- **IA bornée aux chiffres de la fiche** : tout nombre absent des données fournies fait refuser la
  réponse, ainsi que tout conseil ou prévision (`src/lib/question.ts`, `src/lib/resume.ts`).
- **Secrets** : la mise en ligne s'arrête si une variable autre que `NEXT_PUBLIC_` allait être
  publiée (`scripts/verifier-env.mjs`).
- **Abus** : tentatives de connexion et questions (ouvertes sans compte) limitées par minute ;
  le plafond de dépenses de la clé d'API reste le vrai garde-fou.

## Limites

- Les questions à l'IA sont ouvertes en ligne ; les résumés IA ne couvrent pas encore toutes les
  fiches (un résumé qui échoue au contrôle n'est pas publié).
- Les comptes sont mis à jour à la main ; seuls les cours le sont automatiquement.
- Cours tirés d'une API Yahoo Finance non officielle.
- Montants non convertis entre dollars et euros ; US GAAP et IFRS ne sont pas toujours comparables.
- Free cash flow absent quand le rapport ne publie pas les achats d'immobilisations standard.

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

## Cours en bourse

`.github/workflows/cours.yml` les met à jour chaque soir de semaine : import depuis Yahoo Finance,
tests, commit sur `main`, puis mise en ligne. À lancer à la main depuis l'onglet Actions.

La mise en ligne demande, dans les réglages du dépôt (Secrets and variables, Actions) :

| Nom | Type |
|---|---|
| `CLOUDFLARE_API_TOKEN` | secret (modèle « Edit Cloudflare Workers ») |
| `CLOUDFLARE_ACCOUNT_ID` | variable |
| `NEXT_PUBLIC_SUPABASE_URL` | variable |
| `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` | variable |

Sans eux, les cours sont committés mais le site n'est pas republié.
Avant de travailler en local : `git pull`.

## Vérifications

| Commande | Rôle |
|---|---|
| `npm test` | tous les tests (les essais d'accès sont ignorés sans `.env.local` et `.env.essai`) |
| `npm run test:rls` | essais d'accès réels sur Supabase ; échoue si l'environnement manque |
| `npm run lint` | analyse du code |
| `npm run preview` | construction et essai local dans l'environnement Cloudflare |
| `npm run deploy` | construction, contrôle des variables et mise en ligne |
