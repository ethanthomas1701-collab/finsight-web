// Texte affiché pour un signal de risque : calculé ici, en TypeScript pur, pour être testé sans navigateur.

import { formater, formaterMontant, type Devise } from "./format";
import type { CleSignal, Etat, Signal } from "./risques";

const ETATS: Record<Etat, "Signalé" | "Non signalé" | "Non évaluable"> = {
  signale: "Signalé",
  non_signale: "Non signalé",
  non_evaluable: "Non évaluable",
};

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
      return `${formater(valeur)} %`;
    case "baisse_marge":
      return `${formater(valeur)} points`;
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
