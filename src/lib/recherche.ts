// Recherche d'entreprise : sans tenir compte des accents, de la casse ni des apostrophes.

export type Cible = { slug: string; nom: string; pays: "US" | "FR" };

export function normaliser(texte: string): string {
  return texte
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase()
    .replace(/['’‘`´]/g, "")
    .replace(/\s+/g, " ")
    .trim();
}

// Les noms qui commencent par la requête d'abord, puis ceux qui la contiennent ; ordre alphabétique dans chaque groupe.
export function chercher(cibles: Cible[], requete: string): Cible[] {
  const q = normaliser(requete);
  if (q === "") return [];
  const parNom = (a: Cible, b: Cible) => a.nom.localeCompare(b.nom, "fr");
  const debut = cibles.filter((c) => normaliser(c.nom).startsWith(q)).sort(parNom);
  const contient = cibles.filter((c) => !normaliser(c.nom).startsWith(q) && normaliser(c.nom).includes(q)).sort(parNom);
  return [...debut, ...contient];
}
