# Essai d'hébergement : Cloudflare Workers, offre gratuite

Mesure du 2026-12-02 sur https://finsight-web.finsight-labs.workers.dev : 50 chargements de `/` et 50 de `/compte` connecté (compte d'essai A), l'un après l'autre. Les 100 réponses étaient en 200 avec le contenu attendu.

## Temps de calcul (`wrangler tail`)

Le suivi n'a transmis qu'une partie des requêtes (42 sur 100).

| Page | Mesures | Médiane | 95e centile | Maximum | Au-dessus de 10 ms | Issues |
|---|---|---|---|---|---|---|
| `/` | 19 | 19 ms | 210 ms | 210 ms | 19 | toutes `ok` |
| `/compte` | 23 | 15 ms | 27 ms | 72 ms | 23 | toutes `ok` |

Avec 19 mesures, le 95e centile de `/` est égal au maximum.

Non fait : l'essai après 15 minutes sans visite.

## Décision

**À revoir.** Le critère du plan (aucun `exceededCpu` et 95e centile sous 10 ms) n'est pas rempli. Aucun dépassement n'a été refusé pendant l'essai, mais toutes les mesures dépassent la limite gratuite de 10 ms : on ne peut pas compter dessus pour un service payant.

## Pistes

1. Offre Workers Paid : minimum 5 $/mois, 30 millions de ms de calcul incluses ([tarifs](https://developers.cloudflare.com/workers/platform/pricing/)).
2. Pages statiques (requêtes aux fichiers statiques gratuites et illimitées) et lecture de Supabase depuis le navigateur, protégée par RLS. Change l'architecture.
3. Réglage du cache d'OpenNext pour les pages préparées à l'avance. Effet non mesuré ; ne règle probablement pas les pages connectées.

## Conditions commerciales

Non confirmées dans un texte officiel. Seule une réponse du forum Cloudflare indique qu'un site commercial peut utiliser l'offre gratuite. À relire avant de vendre.

## Choix de l'utilisateur (2026-12-02)

Piste 1 : offre gratuite pendant la construction, passage à Workers Paid avant d'ouvrir le paiement (quand le paiement fonctionne en mode test), puis nouvelle mesure. Supabase Pro à réexaminer au même moment.

## Nouvelle mesure (2026-12-08), avec le cache des pages préparées à l'avance

Même essai (50 + 50 chargements, 100 réponses en 200 avec le contenu attendu). Le suivi a transmis 46 requêtes sur 100.

| Page | Mesures | Médiane | 95e centile | Maximum | Au-dessus de 10 ms | Issues |
|---|---|---|---|---|---|---|
| `/` | 25 | 1 ms | 2 ms | 5 ms | 0 | toutes `ok` |
| `/compte` | 21 | 10 ms | 24 ms | 228 ms | 10 | toutes `ok` |

La page d'accueil respecte maintenant le critère. La page connectée ne le respecte pas : la décision du 2026-12-02 ne change pas.

## Mesure avec le renouvellement de session (2026-12-08, commit 29c2868)

Même essai. Le suivi a transmis 47 requêtes sur 100.

| Page | Mesures | Médiane | 95e centile | Maximum | Au-dessus de 10 ms | Issues |
|---|---|---|---|---|---|---|
| `/` | 22 | 1 ms | 3 ms | 8 ms | 0 | toutes `ok` |
| `/compte` | 25 | 14 ms | 25 ms | 219 ms | 25 | toutes `ok` |

La page connectée coûte un peu plus qu'avant (médiane 10 ms puis 14 ms, sur de petits échantillons). La décision ne change pas : Workers Paid avant d'ouvrir le paiement.

## Mesure du 2026-12-08, après la fiche Microsoft (version 172a14ab)

Deux séries, temps de calcul au p95 (95 % des demandes sont sous cette valeur) :

| Page | Série 1 | Série 2 |
|---|---|---|
| `/` | 14 ms | 10 ms |
| `/entreprises/microsoft` | 5 ms | 4 ms |
| `/compte` | 304 ms (médiane 23 ms) | 245 ms (médiane 21 ms) |

Toutes les demandes mesurées ont abouti. Le pic de `/compte` (25 ms au p95 à la mesure précédente) n'est pas expliqué.

## Pic de `/compte` expliqué (2026-12-13, version 172a14ab, sans nouveau déploiement)

Nouvelle mesure avec les temps affichés dans l'ordre des requêtes (`.superpowers/mesure.sh`). Une première tentative a été interrompue par une coupure réseau (`ECONNRESET`) ; la seconde est complète (150 réponses en 200 avec le contenu attendu, 34 mesures pour `/compte`).

| Page | Première requête | Médiane | 95e centile | Maximum |
|---|---|---|---|---|
| `/` | 7 ms | 1 ms | 3 ms | 7 ms |
| `/entreprises/microsoft` | 1 ms | 1 ms | 2 ms | 3 ms |
| `/compte` | **129 ms** | 10 ms | 20 ms | 129 ms |

Le pic est la première requête après un démarrage à froid (chargement du code Supabase et OpenNext). Ensuite `/compte` reste entre 9 et 20 ms. Avec 25 à 35 mesures, le 95e centile est proche du maximum : quelques démarrages à froid suffisent à le faire monter (245–304 ms dans les séries précédentes). Une seule série observée aujourd'hui : explication probable, non prouvée.

Conséquence : pas de défaut de code à corriger. Le coût en régime établi (~10 ms) est à la limite de l'offre gratuite, sans importance sous Workers Paid. Alléger le middleware ou les imports gagnerait quelques ms : à ne faire que si la mesure sous Workers Paid le justifie.
