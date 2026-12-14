import { expect, test } from "vitest";
import { lignesComptes } from "./comptes";
import type { Exercice, Fiche } from "./entreprises";

const ex = (annee: number, plus: Partial<Exercice> = {}): Exercice => ({
  annee, dateFin: `${annee}-12-31`, accession: null,
  chiffreAffaires: 10e9, resultatNet: 1e9, margeNette: 10, freeCashFlow: 2e9,
  currentRatio: 1.5, capitauxPropres: 5e9, passifSurCapitaux: 0.5, croissanceCa: 4, ...plus,
});
const fiche = (exercices: Exercice[]): Fiche => ({ slug: "x", nom: "X", pays: "FR", financier: false, cik: "FR1", devise: "EUR", exercices, anomalies: [] });

test("une colonne par exercice, valeurs en milliards et écart avec l'année d'avant", () => {
  const { annees, lignes } = lignesComptes(fiche([ex(2024), ex(2025, { chiffreAffaires: 11e9, currentRatio: 1.25, margeNette: 12 })]));
  expect(annees).toEqual([2024, 2025]);
  const ca = lignes.find((l) => l.cle === "chiffreAffaires")!;
  expect(ca.valeurs).toEqual(["10,0", "11,0"]);
  expect(ca.unite).toBe("Md€");
  expect(ca.ecart).toBe("+1,0 Md€");
  expect(ca.sens).toBe("hausse");
  expect(lignes.find((l) => l.cle === "currentRatio")!.ecart).toBe("−0,25");
  expect(lignes.find((l) => l.cle === "margeNette")!.ecart).toBe("+2,0 points");
});

test("exercice d'avant manquant : écart « — », jamais zéro", () => {
  const { lignes } = lignesComptes(fiche([ex(2022), ex(2025)]));
  for (const l of lignes) {
    expect(l.ecart).toBe("—");
    expect(l.sens).toBeNull();
  }
});

test("donnée absente : « — » dans la colonne", () => {
  const { lignes } = lignesComptes(fiche([ex(2024, { freeCashFlow: null }), ex(2025, { freeCashFlow: null })]));
  const fcf = lignes.find((l) => l.cle === "freeCashFlow")!;
  expect(fcf.valeurs).toEqual(["—", "—"]);
  expect(fcf.aide).toMatch(/Non disponible/);
});
