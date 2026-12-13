// Signaux de risque : des règles simples et publiques, calculées sur les comptes du dernier exercice.
// Pas de note globale. Une donnée absente donne « non évaluable », jamais « pas de risque ».
// Les seuils sont des repères, justifiés sur la page Méthodologie.

import type { Exercice, Fiche } from "./entreprises";

export type Etat = "signale" | "non_signale" | "non_evaluable";
export type CleSignal =
  | "endettement"
  | "liquidite"
  | "capitaux_negatifs"
  | "perte"
  | "baisse_ca"
  | "baisse_marge"
  | "fcf_negatif";

export type Signal = {
  cle: CleSignal;
  titre: string;
  etat: Etat;
  valeur: number | null;
  seuil: string;
  annee: number;
};

// L'ordre des clés est l'ordre d'affichage.
export const SEUILS: Record<CleSignal, { titre: string; seuil: string }> = {
  endettement: { titre: "Endettement élevé (passif total ÷ capitaux propres)", seuil: "supérieur à 3" },
  liquidite: { titre: "Liquidité faible (current ratio)", seuil: "inférieur à 1" },
  capitaux_negatifs: { titre: "Capitaux propres négatifs", seuil: "capitaux propres inférieurs à 0" },
  perte: { titre: "Perte (résultat net)", seuil: "résultat net inférieur à 0" },
  baisse_ca: { titre: "Baisse du chiffre d'affaires", seuil: "recul de plus de 5 %" },
  baisse_marge: { titre: "Baisse de la marge nette", seuil: "recul de plus de 5 points" },
  fcf_negatif: { titre: "Free cash flow négatif", seuil: "free cash flow inférieur à 0" },
};

type Mesure = { valeur: number | null; declenche: boolean | null };
const NON_EVALUABLE: Mesure = { valeur: null, declenche: null };

const nombre = (v: number | null): v is number => v !== null && Number.isFinite(v);

function mesure(valeur: number | null, declenche: (v: number) => boolean): Mesure {
  return nombre(valeur) ? { valeur, declenche: declenche(valeur) } : NON_EVALUABLE;
}

function endettement(e: Exercice): Mesure {
  // Avec des capitaux propres nuls ou négatifs, le ratio n'a pas de sens : le signal dédié s'en charge.
  if (!nombre(e.capitauxPropres) || e.capitauxPropres <= 0) return NON_EVALUABLE;
  return mesure(e.passifSurCapitaux, (v) => v > 3);
}

function baisseMarge(e: Exercice, precedent: Exercice | undefined): Mesure {
  if (!precedent || !nombre(e.margeNette) || !nombre(precedent.margeNette)) return NON_EVALUABLE;
  // L'écart (en points) est arrondi au dixième pour qu'un recul de 5,0 points exactement ne se déclenche pas à cause du flottant.
  const ecart = Number((e.margeNette - precedent.margeNette).toFixed(1));
  return { valeur: ecart, declenche: ecart < -5 };
}

export function evaluerRisques(fiche: Fiche): Signal[] {
  const exercices = [...fiche.exercices].sort((a, b) => a.annee - b.annee);
  const dernier = exercices[exercices.length - 1];
  const precedent = exercices[exercices.length - 2];
  const mesures: Record<CleSignal, Mesure> = {
    endettement: endettement(dernier),
    liquidite: mesure(dernier.currentRatio, (v) => v < 1),
    capitaux_negatifs: mesure(dernier.capitauxPropres, (v) => v < 0),
    perte: mesure(dernier.resultatNet, (v) => v < 0),
    baisse_ca: mesure(dernier.croissanceCa, (v) => v < -5),
    baisse_marge: baisseMarge(dernier, precedent),
    fcf_negatif: mesure(dernier.freeCashFlow, (v) => v < 0),
  };
  return (Object.keys(SEUILS) as CleSignal[]).map((cle) => {
    // Banques et assurances : leurs ratios trompent, rien n'est évalué.
    const m = fiche.financier ? NON_EVALUABLE : mesures[cle];
    return {
      cle,
      titre: SEUILS[cle].titre,
      seuil: SEUILS[cle].seuil,
      annee: dernier.annee,
      valeur: m.valeur,
      etat: m.declenche === null ? "non_evaluable" : m.declenche ? "signale" : "non_signale",
    };
  });
}
