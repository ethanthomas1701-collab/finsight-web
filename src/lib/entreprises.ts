import type { Devise } from "./format";
import donnees from "@/data/entreprises.json";

export type Exercice = {
  annee: number;
  dateFin: string;
  accession: string | null;
  chiffreAffaires: number | null;
  resultatNet: number | null;
  margeNette: number | null;
  freeCashFlow: number | null;
  currentRatio: number | null;
  capitauxPropres: number | null;
  passifSurCapitaux: number | null;
  croissanceCa: number | null;
};

export type Fiche = {
  slug: string;
  nom: string;
  pays: "US" | "FR";
  financier: boolean;
  cik: string;
  devise: Devise;
  exercices: Exercice[];
  anomalies: { annee: number; controle: string; detail: string }[];
};

// Entreprises du forfait Découverte, importées du pipeline (scripts/importer-donnees.mjs).
export const ENTREPRISES = donnees as Fiche[];

export const NOM_PAYS = { US: "États-Unis", FR: "France" } as const;
