// Chiffres clés d'une entreprise pour ses cartes (accueil et liste). Mêmes fonctions de mise en forme que les fiches.

import type { Fiche } from "./entreprises";
import { formater, formaterMontant } from "./format";
import { evaluerRisques } from "./risques";

export type Resume = {
  slug: string;
  nom: string;
  pays: "US" | "FR";
  annee: number;
  chiffreAffaires: string;
  margeNette: string;
  signaux: string;
};

// Jamais de formule rassurante : on dit combien de règles se sont déclenchées et combien n'ont pas pu être évaluées.
export function libelleSignaux(declenches: number, nonEvaluables: number, total: number): string {
  const base = `${declenches} ${declenches > 1 ? "signaux déclenchés" : "signal déclenché"} sur ${total}`;
  if (nonEvaluables === 0) return base;
  return `${base} · ${nonEvaluables} ${nonEvaluables > 1 ? "non évaluables" : "non évaluable"}`;
}

export function resumer(fiche: Fiche): Resume {
  const dernier = fiche.exercices[fiche.exercices.length - 1];
  const signaux = evaluerRisques(fiche);
  const declenches = signaux.filter((s) => s.etat === "signale").length;
  const nonEvaluables = signaux.filter((s) => s.etat === "non_evaluable").length;
  return {
    slug: fiche.slug,
    nom: fiche.nom,
    pays: fiche.pays,
    annee: dernier.annee,
    chiffreAffaires: formaterMontant(dernier.chiffreAffaires, fiche.devise),
    margeNette: dernier.margeNette === null ? "—" : `${formater(dernier.margeNette)} %`,
    signaux: libelleSignaux(declenches, nonEvaluables, signaux.length),
  };
}
