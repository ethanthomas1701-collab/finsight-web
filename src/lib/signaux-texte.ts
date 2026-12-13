// Texte affiché pour un signal de risque : calculé ici, en TypeScript pur, pour être testé sans navigateur.

import { formater, formaterMontant, type Devise } from "./format";
import type { CleSignal, Etat, Signal } from "./risques";

const ETATS: Record<Etat, "Signalé" | "Non signalé" | "Non évaluable"> = {
  signale: "Signalé",
  non_signale: "Non signalé",
  non_evaluable: "Non évaluable",
};

// Une variation garde son signe : « 5,2 % » seul se lirait comme un recul.
function avecSigne(valeur: number): string {
  const texte = formater(valeur);
  return valeur > 0 && texte !== "0,0" ? `+${texte}` : texte;
}

function formaterValeur(cle: CleSignal, valeur: number | null, devise: Devise): string {
  if (valeur === null) return "—";
  switch (cle) {
    case "capitaux_negatifs":
    case "perte":
    case "fcf_negatif":
      return formaterMontant(valeur, devise);
    case "liquidite":
    case "endettement":
      return formater(valeur, 2);
    case "baisse_ca":
      return `${avecSigne(valeur)} %`;
    case "baisse_marge":
      return `${avecSigne(valeur)} points`;
  }
}

export function ligneSignal(s: Signal, devise: Devise) {
  return {
    titre: s.titre,
    etat: ETATS[s.etat],
    valeur: formaterValeur(s.cle, s.valeur, devise),
    seuil: s.seuil,
    annee: s.annee,
  };
}
