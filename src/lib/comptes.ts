// Tableau « Comptes sur 5 exercices » : une ligne par indicateur, une colonne par exercice, et l'écart avec l'année d'avant.
import type { Fiche } from "./entreprises";
import { formater, variationMontant, variationPoints, type Devise } from "./format";

export type LigneCompte = {
  cle: string;
  libelle: string;
  unite: string;
  aide: string;
  valeurs: string[];
  ecart: string;
  sens: "hausse" | "baisse" | null;
};

const SYMBOLE: Record<Devise, string> = { USD: "$", EUR: "€" };

// Écart entre deux ratios (sans unité) : on les compte en valeur absolue, avec deux décimales.
function ecartRatio(actuel: number | null, precedent: number | null): string {
  if (actuel === null || precedent === null) return "—";
  const ecart = Number((actuel - precedent).toFixed(2));
  return (ecart > 0 ? "+" : "") + formater(ecart, 2);
}

function sensDe(ecart: string): LigneCompte["sens"] {
  return ecart.startsWith("+") ? "hausse" : ecart.startsWith("−") ? "baisse" : null;
}

export function lignesComptes(fiche: Fiche): { annees: number[]; lignes: LigneCompte[] } {
  const exercices = fiche.exercices;
  const dernier = exercices[exercices.length - 1];
  // Comparer seulement à l'année juste avant : un exercice manquant donne « — ».
  const precedent = exercices.find((e) => e.annee === dernier.annee - 1) ?? null;
  const md = `Md${SYMBOLE[fiche.devise]}`;
  const montant = (v: number | null) => formater(v === null ? null : v / 1e9);

  const defs: { cle: string; libelle: string; unite: string; aide: string; valeur: (e: (typeof exercices)[number]) => string; ecart: string }[] = [
    {
      cle: "chiffreAffaires", libelle: "Chiffre d'affaires", unite: md,
      aide: "Tout ce que l'entreprise a vendu sur l'exercice.",
      valeur: (e) => montant(e.chiffreAffaires),
      ecart: variationMontant(dernier.chiffreAffaires, precedent?.chiffreAffaires ?? null, fiche.devise),
    },
    {
      cle: "croissanceCa", libelle: "Croissance du chiffre d'affaires", unite: "",
      aide: "Évolution des ventes par rapport à l'année d'avant.",
      valeur: (e) => (e.croissanceCa === null ? "—" : `${formater(e.croissanceCa)} %`),
      ecart: variationPoints(dernier.croissanceCa, precedent?.croissanceCa ?? null),
    },
    {
      cle: "resultatNet", libelle: "Résultat net", unite: md,
      aide: "Ce qui reste après toutes les charges : bénéfice ou perte.",
      valeur: (e) => montant(e.resultatNet),
      ecart: variationMontant(dernier.resultatNet, precedent?.resultatNet ?? null, fiche.devise),
    },
    {
      cle: "margeNette", libelle: "Marge nette", unite: "",
      aide: "La part des ventes qui devient du bénéfice.",
      valeur: (e) => (e.margeNette === null ? "—" : `${formater(e.margeNette)} %`),
      ecart: variationPoints(dernier.margeNette, precedent?.margeNette ?? null),
    },
    {
      cle: "freeCashFlow", libelle: "Free cash flow", unite: md,
      aide: dernier.freeCashFlow === null ? "Non disponible pour cette entreprise dans nos données." : "L'argent dégagé après les investissements.",
      valeur: (e) => montant(e.freeCashFlow),
      ecart: variationMontant(dernier.freeCashFlow, precedent?.freeCashFlow ?? null, fiche.devise),
    },
    {
      cle: "currentRatio", libelle: "Liquidité (current ratio)", unite: "",
      aide: "Actifs à court terme divisés par les dettes à court terme.",
      valeur: (e) => formater(e.currentRatio, 2),
      ecart: ecartRatio(dernier.currentRatio, precedent?.currentRatio ?? null),
    },
    {
      cle: "passifSurCapitaux", libelle: "Passif / capitaux propres", unite: "",
      aide: "Tout ce que l'entreprise doit, rapporté à ses fonds propres.",
      valeur: (e) => formater(e.passifSurCapitaux, 2),
      ecart: ecartRatio(dernier.passifSurCapitaux, precedent?.passifSurCapitaux ?? null),
    },
  ];

  return {
    annees: exercices.map((e) => e.annee),
    lignes: defs.map(({ valeur, ecart, ...d }) => ({ ...d, valeurs: exercices.map(valeur), ecart, sens: sensDe(ecart) })),
  };
}
