// Liens de la navigation commune. Aucun lien vers une page indisponible (pas de connexion tant que les comptes sont fermés).

export const LIENS = [
  { href: "/entreprises", libelle: "Entreprises" },
  { href: "/comparer", libelle: "Comparer" },
  { href: "/methodologie", libelle: "Méthodologie" },
];

// Actif sur la page elle-même et sur ses sous-pages, pas sur une adresse qui lui ressemble seulement.
export function estActif(chemin: string, href: string): boolean {
  return chemin === href || chemin.startsWith(href + "/");
}
