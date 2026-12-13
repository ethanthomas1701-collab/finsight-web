import { expect, test } from "vitest";
import { construireFiche, lireCsv } from "./importer-donnees.mjs";

const ligne = (annee: number, plus: Record<string, string> = {}) => ({
  cik: "789019",
  entreprise: "MICROSOFT CORP",
  annee: String(annee),
  date_fin: `${annee}-06-30`,
  chiffre_affaires: "100.0",
  resultat_net: "10.0",
  marge_nette: "0.4030538905915218",
  free_cash_flow: "",
  current_ratio: "1.5",
  devise: "USD",
  ...plus,
});

test("champ entre guillemets avec virgule : une seule colonne", () => {
  const texte = '﻿entreprise,annee,detail\r\n"AMAZON.COM, INC.",2007,"total_actif, total_passif"\r\n';
  expect(lireCsv(texte)).toEqual([
    { entreprise: "AMAZON.COM, INC.", annee: "2007", detail: "total_actif, total_passif" },
  ]);
});

test("5 derniers exercices, triés, champ vide en null et marge en pourcentage", () => {
  const lignes = [2026, 2019, 2022, 2024, 2021, 2023, 2025].map((a) => ligne(a));
  lignes.push(ligne(2027, { cik: "320193" }));
  const fiche = construireFiche(lignes, [], "789019");
  expect(fiche.exercices.map((e) => e.annee)).toEqual([2022, 2023, 2024, 2025, 2026]);
  expect(fiche.exercices[0].freeCashFlow).toBeNull();
  expect(fiche.exercices[0].margeNette).toBeCloseTo(40.30538905915218, 10);
  expect(fiche).toMatchObject({ slug: "microsoft", nom: "Microsoft", cik: "789019", devise: "USD" });
});

test("anomalies de cette entreprise et des exercices affichés seulement", () => {
  const anomalie = (entreprise: string, annee: string) => ({ entreprise, annee, controle: "donnee_manquante", detail: "x" });
  const fiche = construireFiche(
    [ligne(2025), ligne(2026)],
    [anomalie("MICROSOFT CORP", "2008"), anomalie("Accor", "2025"), anomalie("MICROSOFT CORP", "2026")],
    "789019",
  );
  expect(fiche.anomalies).toEqual([{ annee: 2026, controle: "donnee_manquante", detail: "x" }]);
});

test("entreprise absente des données : erreur", () => {
  expect(() => construireFiche([ligne(2026)], [], "1")).toThrow("1");
});

test("numéro de rapport conservé, vide ou mal formé en null", () => {
  const fiche = construireFiche(
    [
      ligne(2024, { accession: "0000950170-24-087843" }),
      ligne(2025, { accession: "" }),
      ligne(2026, { accession: "../etc/passwd" }),
    ],
    [],
    "789019",
  );
  expect(fiche.exercices.map((e) => e.accession)).toEqual(["0000950170-24-087843", null, null]);
});
