// Données de l'aperçu de fiche affiché sur l'accueil, calculées à la compilation à partir des vraies données.

import type { Fiche } from "./entreprises";
import { formater, hauteurBarre, type Devise } from "./format";
import { evaluerRisques } from "./risques";
import { ligneSignal } from "./signaux-texte";

export type Apercu = {
  slug: string;
  nom: string;
  annee: number;
  devise: Devise;
  barres: { annee: number; hauteur: number; valeur: string }[];
  signaux: { titre: string; etat: string; valeur: string }[];
};

export function donneesApercu(fiche: Fiche): Apercu {
  const max = Math.max(0, ...fiche.exercices.map((e) => e.chiffreAffaires ?? 0));
  const dernier = fiche.exercices[fiche.exercices.length - 1];
  return {
    slug: fiche.slug,
    nom: fiche.nom,
    annee: dernier.annee,
    devise: fiche.devise,
    barres: fiche.exercices.map((e) => ({
      annee: e.annee,
      hauteur: hauteurBarre(e.chiffreAffaires, max),
      valeur: formater(e.chiffreAffaires === null ? null : e.chiffreAffaires / 1e9, 0),
    })),
    signaux: evaluerRisques(fiche)
      .slice(0, 3)
      .map((s) => {
        const l = ligneSignal(s, fiche.devise);
        return { titre: l.titre, etat: l.etat, valeur: l.valeur };
      }),
  };
}
