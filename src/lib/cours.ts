export type Point = [mois: string, cloture: number];
export type Cours = { ticker: string; devise: "USD" | "EUR"; points: Point[]; releve?: string };

export const LARGEUR = 600;
export const HAUTEUR = 200;

/** Variation en % entre le premier et le dernier point ; null s'il y a moins de deux points. */
export function variationCours(points: Point[]): number | null {
  if (points.length < 2 || points[0][1] === 0) return null;
  return ((points[points.length - 1][1] - points[0][1]) / points[0][1]) * 100;
}

/** Points du tracé SVG (axe vertical de 0 à HAUTEUR, le plus haut cours en haut). */
export function trace(points: Point[]): string {
  if (points.length < 2) return "";
  const valeurs = points.map((p) => p[1]);
  const min = Math.min(...valeurs);
  const max = Math.max(...valeurs);
  const etendue = max - min || 1;
  return points
    .map((p, i) => {
      const x = (i / (points.length - 1)) * LARGEUR;
      const y = HAUTEUR - ((p[1] - min) / etendue) * HAUTEUR;
      return `${x.toFixed(1)},${y.toFixed(1)}`;
    })
    .join(" ");
}

export function moisFr(mois: string): string {
  const [a, m] = mois.split("-");
  return `${m}/${a}`;
}

/** Légende du dernier cours : tant que son mois n'est pas fini, ce n'est pas une clôture mensuelle. */
export function libelleDernierCours({ points, releve }: Pick<Cours, "points" | "releve">): string {
  const mois = points[points.length - 1][0];
  if (!releve?.startsWith(mois)) return `Dernière clôture mensuelle (${moisFr(mois)})`;
  return `Cours du ${releve.split("-").reverse().join("/")}`;
}
