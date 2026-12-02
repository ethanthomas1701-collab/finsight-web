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
