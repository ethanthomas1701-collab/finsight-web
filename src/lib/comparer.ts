import type { Fiche } from "./entreprises";
import { formater, formaterMontant } from "./format";

export type CleIndicateur = "chiffreAffaires" | "resultatNet" | "margeNette" | "freeCashFlow" | "currentRatio";

export const INDICATEURS: { cle: CleIndicateur; titre: string; montant: boolean }[] = [
  { cle: "chiffreAffaires", titre: "Chiffre d'affaires", montant: true },
  { cle: "resultatNet", titre: "Résultat net", montant: true },
  { cle: "margeNette", titre: "Marge nette", montant: false },
  { cle: "freeCashFlow", titre: "Free cash flow", montant: true },
  { cle: "currentRatio", titre: "Ratio de liquidité", montant: false },
];

function mettreEnForme(cle: CleIndicateur, valeur: number | null, devise: Fiche["devise"]): string {
  if (valeur === null) return "—";
  if (cle === "margeNette") return `${formater(valeur)} %`;
  if (cle === "currentRatio") return formater(valeur, 2);
  return formaterMontant(valeur, devise);
}

// Années récentes d'abord. Une année absente d'une entreprise s'affiche « — ».
export function comparer(a: Fiche, b: Fiche, cle: CleIndicateur) {
  const annees = [...new Set([...a.exercices, ...b.exercices].map((e) => e.annee))].sort((x, y) => y - x);
  const valeur = (f: Fiche, annee: number) => {
    const e = f.exercices.find((x) => x.annee === annee);
    return e ? mettreEnForme(cle, e[cle], f.devise) : "—";
  };
  const montant = INDICATEURS.find((i) => i.cle === cle)?.montant ?? false;
  return {
    lignes: annees.map((annee) => ({ annee, a: valeur(a, annee), b: valeur(b, annee) })),
    devisesDifferentes: montant && a.devise !== b.devise,
  };
}

// Choix de départ du comparateur : l'entreprise demandée par l'adresse (?a=) si elle existe, sinon la première ;
// la seconde est la première qui en diffère.
export function choisirInitial(slugs: string[], demande: string | null): { a: string; b: string } {
  const a = demande !== null && slugs.includes(demande) ? demande : slugs[0];
  return { a, b: slugs.find((s) => s !== a) ?? a };
}
