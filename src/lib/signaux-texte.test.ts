import { expect, test } from "vitest";
import { ligneSignal } from "./signaux-texte";
import type { Signal } from "./risques";

const signal = (plus: Partial<Signal>): Signal => ({
  cle: "perte", titre: "Perte (résultat net)", etat: "signale", valeur: -2.5e9, seuil: "inférieur à 0", annee: 2026, ...plus,
});

test("état en toutes lettres", () => {
  expect(ligneSignal(signal({ etat: "signale" }), "USD").etat).toBe("Signalé");
  expect(ligneSignal(signal({ etat: "non_signale" }), "USD").etat).toBe("Non signalé");
  expect(ligneSignal(signal({ etat: "non_evaluable", valeur: null }), "USD").etat).toBe("Non évaluable");
});

test("valeur mise en forme selon le signal, « — » si absente", () => {
  expect(ligneSignal(signal({}), "USD").valeur).toBe("−2,5 Md$");
  expect(ligneSignal(signal({ cle: "perte" }), "EUR").valeur).toBe("−2,5 Md€");
  expect(ligneSignal(signal({ cle: "liquidite", valeur: 1.2345 }), "EUR").valeur).toBe("1,23");
  expect(ligneSignal(signal({ cle: "endettement", valeur: 4.5 }), "EUR").valeur).toBe("4,50");
  expect(ligneSignal(signal({ cle: "baisse_ca", valeur: -6.04 }), "USD").valeur).toBe("−6,0 %");
  expect(ligneSignal(signal({ cle: "baisse_marge", valeur: -5.1 }), "USD").valeur).toBe("−5,1 points");
  expect(ligneSignal(signal({ cle: "fcf_negatif", valeur: null, etat: "non_evaluable" }), "EUR").valeur).toBe("—");
});

test("titre, seuil et exercice repris tels quels ; jamais de formule rassurante", () => {
  const l = ligneSignal(signal({ etat: "non_signale" }), "USD");
  expect(l).toMatchObject({ titre: "Perte (résultat net)", seuil: "inférieur à 0", annee: 2026 });
  for (const etat of ["signale", "non_signale", "non_evaluable"] as const) {
    expect(JSON.stringify(ligneSignal(signal({ etat }), "USD")).toLowerCase()).not.toMatch(/aucun risque|sain/);
  }
});

test("variations : le signe est toujours affiché, pour ne pas confondre une hausse avec un recul", () => {
  expect(ligneSignal(signal({ cle: "baisse_ca", valeur: 5.24, etat: "non_signale" }), "EUR").valeur).toBe("+5,2 %");
  expect(ligneSignal(signal({ cle: "baisse_marge", valeur: 4.2, etat: "non_signale" }), "EUR").valeur).toBe("+4,2 points");
  expect(ligneSignal(signal({ cle: "baisse_ca", valeur: 0, etat: "non_signale" }), "EUR").valeur).toBe("0,0 %");
});
