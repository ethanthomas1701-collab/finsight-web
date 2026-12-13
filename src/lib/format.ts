// Mise en forme des nombres à la française. Une donnée absente s'affiche « — », jamais zéro.

const ABSENT = "—";
const MOINS = "−";

function absent(valeur: number | null): valeur is null {
  return valeur === null || !Number.isFinite(valeur);
}

export function formater(valeur: number | null, decimales = 1): string {
  if (absent(valeur)) return ABSENT;
  const [entier, fraction] = Math.abs(valeur).toFixed(decimales).split(".");
  const milliers = entier.replace(/\B(?=(\d{3})+(?!\d))/g, " ");
  const signe = valeur < 0 && Number(valeur.toFixed(decimales)) !== 0 ? MOINS : "";
  return signe + milliers + (fraction ? "," + fraction : "");
}

// Écart entre deux taux exprimés en pourcentage : il se compte en points.
export function variationPoints(actuel: number | null, precedent: number | null): string {
  if (absent(actuel) || absent(precedent)) return ABSENT;
  const ecart = Number((actuel - precedent).toFixed(1));
  const signe = ecart > 0 ? "+" : "";
  return `${signe}${formater(ecart)} ${Math.abs(ecart) >= 2 ? "points" : "point"}`;
}

// Montants affichés en milliards, dans la devise de l'entreprise.
export type Devise = "USD" | "EUR";
const SYMBOLE: Record<Devise, string> = { USD: "$", EUR: "€" };

export function formaterMontant(valeur: number | null, devise: Devise = "USD"): string {
  return absent(valeur) ? ABSENT : `${formater(valeur / 1e9)} Md${SYMBOLE[devise]}`;
}

export function variationMontant(actuel: number | null, precedent: number | null, devise: Devise = "USD"): string {
  if (absent(actuel) || absent(precedent)) return ABSENT;
  const ecart = actuel - precedent;
  const signe = Number((ecart / 1e9).toFixed(1)) > 0 ? "+" : "";
  return signe + formaterMontant(ecart, devise);
}

// Hauteur en pourcentage du plus grand montant : une valeur absente ou négative n'a pas de barre.
export function hauteurBarre(valeur: number | null, max: number): number {
  if (absent(valeur) || max <= 0) return 0;
  return Math.min(100, Math.max(0, (valeur / max) * 100));
}
