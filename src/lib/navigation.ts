// Liens de la navigation commune. Connexion et inscription sont dans le bandeau (Bandeau.tsx).

export const LIENS = [
  { href: "/entreprises", libelle: "Entreprises" },
  { href: "/comparer", libelle: "Comparer" },
  { href: "/methodologie", libelle: "Méthodologie" },
];

// Actif sur la page elle-même et sur ses sous-pages, pas sur une adresse qui lui ressemble seulement.
export function estActif(chemin: string, href: string): boolean {
  return chemin === href || chemin.startsWith(href + "/");
}
