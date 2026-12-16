import type { Exercice, Fiche } from "./entreprises";
import { formater, formaterMontant } from "./format";

export type CleIndicateur =
  | "chiffreAffaires"
  | "croissanceCa"
  | "resultatNet"
  | "margeNette"
  | "freeCashFlow"
  | "currentRatio"
  | "passifSurCapitaux";

type Indicateur = {
  cle: CleIndicateur;
  titre: string;
  format: "montant" | "pourcent" | "ratio";
  // Sens favorable d'un taux ; les montants dépendent de la taille et de la devise, ils n'en ont pas.
  favorable?: "haut" | "bas";
};

export const INDICATEURS: Indicateur[] = [
  { cle: "chiffreAffaires", titre: "Chiffre d'affaires", format: "montant" },
  { cle: "croissanceCa", titre: "Croissance du chiffre d'affaires", format: "pourcent", favorable: "haut" },
  { cle: "resultatNet", titre: "Résultat net", format: "montant" },
  { cle: "margeNette", titre: "Marge nette", format: "pourcent", favorable: "haut" },
  { cle: "freeCashFlow", titre: "Free cash flow", format: "montant" },
  { cle: "currentRatio", titre: "Ratio de liquidité", format: "ratio", favorable: "haut" },
  { cle: "passifSurCapitaux", titre: "Passif ÷ capitaux propres", format: "ratio", favorable: "bas" },
];

const indicateur = (cle: CleIndicateur) => INDICATEURS.find((i) => i.cle === cle)!;

function mettreEnForme(cle: CleIndicateur, valeur: number | null, devise: Fiche["devise"]): string {
  if (valeur === null) return "—";
  const { format } = indicateur(cle);
  if (format === "pourcent") return `${formater(valeur)} %`;
  if (format === "ratio") return formater(valeur, 2);
  return formaterMontant(valeur, devise);
}

// Années récentes d'abord. Une année absente d'une entreprise s'affiche « — ».
export function comparer(a: Fiche, b: Fiche, cle: CleIndicateur) {
  const annees = [...new Set([...a.exercices, ...b.exercices].map((e) => e.annee))].sort((x, y) => y - x);
  const valeur = (f: Fiche, annee: number) => {
    const e = f.exercices.find((x) => x.annee === annee);
    return e ? mettreEnForme(cle, e[cle], f.devise) : "—";
  };
  return {
    lignes: annees.map((annee) => ({ annee, a: valeur(a, annee), b: valeur(b, annee) })),
    devisesDifferentes: indicateur(cle).format === "montant" && a.devise !== b.devise,
  };
}

// Valeur utilisable pour juger : avec des capitaux propres nuls ou négatifs, le ratio d'endettement n'a pas de sens.
function jugeable(e: Exercice, cle: CleIndicateur): number | null {
  if (cle === "passifSurCapitaux" && !(e.capitauxPropres !== null && e.capitauxPropres > 0)) return null;
  return e[cle];
}

const dernier = (f: Fiche) => f.exercices.reduce((x, y) => (y.annee > x.annee ? y : x));

/** Dernier exercice de chaque entreprise, tous indicateurs. */
export function synthese(a: Fiche, b: Fiche) {
  const ea = dernier(a);
  const eb = dernier(b);
  return INDICATEURS.map(({ cle, titre, favorable }) => {
    const va = jugeable(ea, cle);
    const vb = jugeable(eb, cle);
    const texteA = mettreEnForme(cle, ea[cle], a.devise);
    const texteB = mettreEnForme(cle, eb[cle], b.devise);
    let favori: "a" | "b" | null = null;
    // Les ratios des banques et assurances trompent : rien n'est désigné.
    if (favorable && !a.financier && !b.financier && va !== null && vb !== null && texteA !== texteB) {
      favori = (va > vb) === (favorable === "haut") ? "a" : "b";
    }
    return { cle, titre, a: texteA, b: texteB, favori };
  });
}

/** Valeurs par exercice avec la longueur de barre (0 à 100). */
export function serie(a: Fiche, b: Fiche, cle: CleIndicateur) {
  const { lignes, devisesDifferentes } = comparer(a, b, cle);
  const maximum = (f: Fiche) => Math.max(0, ...f.exercices.map((e) => Math.abs(e[cle] ?? 0)));
  const commun = Math.max(maximum(a), maximum(b));
  const barre = (f: Fiche, annee: number, texte: string) => {
    const v = f.exercices.find((e) => e.annee === annee)?.[cle] ?? null;
    const max = devisesDifferentes ? maximum(f) : commun;
    return { texte, part: v === null || max === 0 ? 0 : (Math.abs(v) / max) * 100, negatif: v !== null && v < 0 };
  };
  return {
    echellesSeparees: devisesDifferentes,
    lignes: lignes.map((l) => ({ annee: l.annee, a: barre(a, l.annee, l.a), b: barre(b, l.annee, l.b) })),
  };
}

export type PointCompare = { periode: string; a: number; b: number };

/** Deux séries ramenées à 100 à leur première période commune : comparables même en devises différentes. */
export function base100(a: [string, number | null][], b: [string, number | null][]): PointCompare[] {
  const autres = new Map(b);
  const communs = a.flatMap(([periode, va]) => {
    const vb = autres.get(periode);
    return va !== null && vb !== null && vb !== undefined ? [{ periode, a: va, b: vb }] : [];
  });
  communs.sort((x, y) => x.periode.localeCompare(y.periode));
  const depart = communs.findIndex((p) => p.a > 0 && p.b > 0);
  if (depart < 0) return [];
  const origine = communs[depart];
  return communs.slice(depart).map((p) => ({ periode: p.periode, a: (p.a / origine.a) * 100, b: (p.b / origine.b) * 100 }));
}

// Choix de départ du comparateur : les entreprises demandées par l'adresse (?a=&b=) si elles existent ;
// la seconde diffère toujours de la première.
export function choisirInitial(slugs: string[], demandeA: string | null, demandeB: string | null = null): { a: string; b: string } {
  const a = demandeA !== null && slugs.includes(demandeA) ? demandeA : slugs[0];
  const b = demandeB !== null && demandeB !== a && slugs.includes(demandeB) ? demandeB : slugs.find((s) => s !== a);
  return { a, b: b ?? a };
}
