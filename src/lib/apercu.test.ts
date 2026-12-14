import { expect, test } from "vitest";
import donnees from "../data/entreprises.json";
import { libelleSignaux, resumer } from "./apercu";
import type { Fiche } from "./entreprises";

const fiches = donnees as Fiche[];
const fiche = (slug: string) => fiches.find((f) => f.slug === slug)!;

test("libellé des signaux : singulier, pluriel, non évaluables", () => {
  expect(libelleSignaux(0, 0, 7)).toBe("0 signal déclenché sur 7");
  expect(libelleSignaux(1, 0, 7)).toBe("1 signal déclenché sur 7");
  expect(libelleSignaux(2, 0, 7)).toBe("2 signaux déclenchés sur 7");
  expect(libelleSignaux(0, 1, 7)).toBe("0 signal déclenché sur 7 · 1 non évaluable");
  expect(libelleSignaux(1, 3, 7)).toBe("1 signal déclenché sur 7 · 3 non évaluables");
});

test("résumé d'Hermès : montant en Md€, marge en %, signaux comptés sur 7", () => {
  const r = resumer(fiche("hermes"));
  expect(r).toMatchObject({ slug: "hermes", nom: "Hermès", pays: "FR", annee: 2025 });
  expect(r.chiffreAffaires).toMatch(/^\d+,\d Md€$/);
  expect(r.margeNette).toMatch(/^\d+,\d %$/);
  expect(r.signaux).toBe("0 signal déclenché sur 7");
});

test("LVMH : free cash flow absent, donc un signal non évaluable annoncé", () => {
  expect(resumer(fiche("lvmh")).signaux).toBe("0 signal déclenché sur 7 · 1 non évaluable");
});

test("donnée absente : « — », jamais zéro", () => {
  const f = structuredClone(fiche("hermes"));
  const dernier = f.exercices[f.exercices.length - 1];
  dernier.margeNette = null;
  dernier.chiffreAffaires = null;
  const r = resumer(f);
  expect(r.margeNette).toBe("—");
  expect(r.chiffreAffaires).toBe("—");
});

test("aucune chaîne rassurante sur aucune des entreprises", () => {
  for (const f of fiches) {
    const texte = JSON.stringify(resumer(f)).toLowerCase();
    expect(texte).not.toMatch(/aucun risque|sans risque|\bsaine?s?\b/);
  }
});
