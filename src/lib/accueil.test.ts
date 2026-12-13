import { expect, test } from "vitest";
import donnees from "../data/entreprises.json";
import { donneesApercu } from "./accueil";
import type { Fiche } from "./entreprises";

const hermes = () => (donnees as Fiche[]).find((f) => f.slug === "hermes")!;

test("aperçu d'Hermès : 5 barres, la plus haute à 100, aucune hors 0-100", () => {
  const a = donneesApercu(hermes());
  expect(a).toMatchObject({ slug: "hermes", nom: "Hermès" });
  expect(a.barres).toHaveLength(5);
  expect(Math.max(...a.barres.map((b) => b.hauteur))).toBe(100);
  expect(a.barres.every((b) => b.hauteur >= 0 && b.hauteur <= 100)).toBe(true);
  expect(a.barres.map((b) => b.annee)).toEqual([2021, 2022, 2023, 2024, 2025]);
});

test("chiffre d'affaires absent : barre à zéro et « — »", () => {
  const f = structuredClone(hermes());
  f.exercices[0].chiffreAffaires = null;
  const b = donneesApercu(f).barres[0];
  expect(b).toMatchObject({ hauteur: 0, valeur: "—" });
});

test("trois signaux, chacun avec un état en toutes lettres et une valeur", () => {
  const { signaux } = donneesApercu(hermes());
  expect(signaux).toHaveLength(3);
  for (const s of signaux) {
    expect(["Signalé", "Non signalé", "Non évaluable"]).toContain(s.etat);
    expect(s.valeur.length).toBeGreaterThan(0);
    expect(s.titre.length).toBeGreaterThan(0);
  }
});

test("le dernier exercice et la devise sont indiqués", () => {
  const a = donneesApercu(hermes());
  expect(a.annee).toBe(2025);
  expect(a.devise).toBe("EUR");
});
