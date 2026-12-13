// Entreprise précédente et suivante dans l'ordre alphabétique français, en boucle.

type Ref = { slug: string; nom: string };

export function voisines(slug: string, fiches: Ref[]): { precedente: Ref; suivante: Ref } {
  const triees = fiches.map(({ slug, nom }) => ({ slug, nom })).sort((a, b) => a.nom.localeCompare(b.nom, "fr"));
  const i = triees.findIndex((f) => f.slug === slug);
  if (i < 0) throw new Error(`Entreprise inconnue : ${slug}`);
  return {
    precedente: triees[(i - 1 + triees.length) % triees.length],
    suivante: triees[(i + 1) % triees.length],
  };
}
