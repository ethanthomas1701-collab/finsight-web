import { describe, expect, test } from "vitest";
import { evaluerRisques, SEUILS, type CleSignal } from "./risques";
import type { Exercice, Fiche } from "./entreprises";

const exercice = (annee: number, plus: Partial<Exercice> = {}): Exercice => ({
  annee, dateFin: `${annee}-12-31`, accession: null, chiffreAffaires: 100, resultatNet: 10,
  margeNette: 10, freeCashFlow: 5, currentRatio: 2, capitauxPropres: 50, passifSurCapitaux: 1, croissanceCa: 5,
  ...plus,
});
const fiche = (exercices: Exercice[], financier = false): Fiche => ({
  slug: "x", nom: "X", pays: "US", financier, cik: "1", devise: "USD", exercices, anomalies: [],
});
const etat = (f: Fiche, cle: CleSignal) => evaluerRisques(f).find((s) => s.cle === cle)!.etat;
const dernier = (plus: Partial<Exercice>) => fiche([exercice(2025), exercice(2026, plus)]);

describe("règles, seuil strict", () => {
  test("perte", () => {
    expect(etat(dernier({ resultatNet: -1 }), "perte")).toBe("signale");
    expect(etat(dernier({ resultatNet: 0 }), "perte")).toBe("non_signale");
    expect(etat(dernier({ resultatNet: null }), "perte")).toBe("non_evaluable");
  });
  test("liquidité", () => {
    expect(etat(dernier({ currentRatio: 0.99 }), "liquidite")).toBe("signale");
    expect(etat(dernier({ currentRatio: 1 }), "liquidite")).toBe("non_signale");
    expect(etat(dernier({ currentRatio: null }), "liquidite")).toBe("non_evaluable");
  });
  test("endettement", () => {
    expect(etat(dernier({ passifSurCapitaux: 3.01 }), "endettement")).toBe("signale");
    expect(etat(dernier({ passifSurCapitaux: 3 }), "endettement")).toBe("non_signale");
    expect(etat(dernier({ passifSurCapitaux: null }), "endettement")).toBe("non_evaluable");
  });
  test("capitaux propres négatifs", () => {
    expect(etat(dernier({ capitauxPropres: -1 }), "capitaux_negatifs")).toBe("signale");
    expect(etat(dernier({ capitauxPropres: 0 }), "capitaux_negatifs")).toBe("non_signale");
    expect(etat(dernier({ capitauxPropres: null }), "capitaux_negatifs")).toBe("non_evaluable");
  });
  test("baisse du chiffre d'affaires", () => {
    expect(etat(dernier({ croissanceCa: -5.1 }), "baisse_ca")).toBe("signale");
    expect(etat(dernier({ croissanceCa: -5 }), "baisse_ca")).toBe("non_signale");
    expect(etat(dernier({ croissanceCa: null }), "baisse_ca")).toBe("non_evaluable");
  });
  test("free cash flow", () => {
    expect(etat(dernier({ freeCashFlow: -1 }), "fcf_negatif")).toBe("signale");
    expect(etat(dernier({ freeCashFlow: 0 }), "fcf_negatif")).toBe("non_signale");
    expect(etat(dernier({ freeCashFlow: null }), "fcf_negatif")).toBe("non_evaluable");
  });
});

describe("baisse de la marge", () => {
  const marges = (avant: number | null, apres: number | null) =>
    fiche([exercice(2025, { margeNette: avant }), exercice(2026, { margeNette: apres })]);
  test("plus de 5 points de recul : signalé", () => {
    expect(etat(marges(20, 14.9), "baisse_marge")).toBe("signale");
    expect(evaluerRisques(marges(20, 14.9)).find((s) => s.cle === "baisse_marge")!.valeur).toBe(-5.1);
  });
  test("exactement 5 points : non signalé", () => {
    expect(etat(marges(20, 15), "baisse_marge")).toBe("non_signale");
  });
  test("un seul exercice, ou une marge absente : non évaluable", () => {
    expect(etat(fiche([exercice(2026)]), "baisse_marge")).toBe("non_evaluable");
    expect(etat(marges(null, 10), "baisse_marge")).toBe("non_evaluable");
    expect(etat(marges(20, null), "baisse_marge")).toBe("non_evaluable");
  });
});

describe("cas limites", () => {
  test("capitaux propres nuls ou négatifs : l'endettement n'a pas de sens, non évaluable", () => {
    expect(etat(dernier({ capitauxPropres: 0, passifSurCapitaux: Infinity }), "endettement")).toBe("non_evaluable");
    expect(etat(dernier({ capitauxPropres: -10, passifSurCapitaux: -4 }), "endettement")).toBe("non_evaluable");
    expect(etat(dernier({ capitauxPropres: -10, passifSurCapitaux: -4 }), "capitaux_negatifs")).toBe("signale");
  });
  test("société financière : sept signaux non évaluables, données complètes", () => {
    const signaux = evaluerRisques(fiche([exercice(2025), exercice(2026, { resultatNet: -5, currentRatio: 0.5 })], true));
    expect(signaux).toHaveLength(7);
    expect(signaux.every((s) => s.etat === "non_evaluable" && s.valeur === null)).toBe(true);
  });
  test("sept signaux, dans l'ordre des seuils, sur le dernier exercice, quel que soit l'ordre d'entrée", () => {
    const signaux = evaluerRisques(fiche([exercice(2026), exercice(2024), exercice(2025)]));
    expect(signaux.map((s) => s.cle)).toEqual(Object.keys(SEUILS));
    expect(signaux.every((s) => s.annee === 2026)).toBe(true);
  });
  test("valeur renseignée quand évaluable, null sinon", () => {
    const s = evaluerRisques(dernier({ currentRatio: 0.8, freeCashFlow: null }));
    expect(s.find((x) => x.cle === "liquidite")!.valeur).toBe(0.8);
    expect(s.find((x) => x.cle === "fcf_negatif")!.valeur).toBeNull();
  });
  test("aucune donnée du tout : tout est non évaluable, jamais non signalé", () => {
    const vide = fiche([exercice(2026, {
      resultatNet: null, currentRatio: null, passifSurCapitaux: null, capitauxPropres: null,
      croissanceCa: null, freeCashFlow: null, margeNette: null,
    })]);
    expect(evaluerRisques(vide).every((s) => s.etat === "non_evaluable")).toBe(true);
  });
});
