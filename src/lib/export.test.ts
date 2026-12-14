import { expect, test } from "vitest";
import { versCsv } from "./export";
import type { Fiche } from "./entreprises";

const fiche: Fiche = {
  slug: "x", nom: "X", pays: "FR", financier: false, cik: "FR1", devise: "EUR", anomalies: [],
  exercices: [{ annee: 2025, dateFin: "2025-12-31", accession: null, chiffreAffaires: 100, resultatNet: 10, margeNette: 10, freeCashFlow: null, currentRatio: 1.5, capitauxPropres: 50, passifSurCapitaux: 0.5, croissanceCa: 4 }],
};

test("en-tête, une ligne par exercice, donnée absente vide et non zéro", () => {
  const [entete, ligne, fin] = versCsv(fiche).split("\r\n");
  expect(entete.split(",")).toHaveLength(11);
  expect(ligne).toBe("2025,2025-12-31,EUR,100,10,10,,1.5,50,0.5,4");
  expect(fin).toBe("");
});
