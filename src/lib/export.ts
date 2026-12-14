// Export CSV d'une fiche : une ligne par exercice. Une donnée absente reste vide, jamais zéro.
import type { Fiche } from "./entreprises";

const COLONNES = [
  "annee", "date_fin", "devise", "chiffre_affaires", "resultat_net", "marge_nette_pct",
  "free_cash_flow", "current_ratio", "capitaux_propres", "passif_sur_capitaux", "croissance_ca_pct",
] as const;

const champ = (v: number | string | null) => (v === null ? "" : String(v));

export function versCsv(fiche: Fiche): string {
  const lignes = fiche.exercices.map((e) =>
    [e.annee, e.dateFin, fiche.devise, e.chiffreAffaires, e.resultatNet, e.margeNette, e.freeCashFlow, e.currentRatio, e.capitauxPropres, e.passifSurCapitaux, e.croissanceCa]
      .map(champ)
      .join(","),
  );
  return [COLONNES.join(","), ...lignes].join("\r\n") + "\r\n";
}
