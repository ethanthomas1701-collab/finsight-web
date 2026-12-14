import { expect, test } from "vitest";
import { HAUTEUR, LARGEUR, trace, variationCours, type Point } from "./cours";
import { lireCours } from "../../scripts/importer-cours.mjs";

const pts: Point[] = [["2024-01", 100], ["2024-02", 150], ["2024-03", 50]];

test("variation entre premier et dernier point", () => {
  expect(variationCours(pts)).toBe(-50);
  expect(variationCours([["2024-01", 10]])).toBeNull();
});

test("le tracé couvre toute la largeur, le plus haut cours en haut", () => {
  const [a, b, c] = trace(pts).split(" ");
  expect(a).toBe(`0.0,${(HAUTEUR / 2).toFixed(1)}`);
  expect(b).toBe(`${LARGEUR / 2}.0,0.0`);
  expect(c).toBe(`${LARGEUR}.0,${HAUTEUR}.0`);
});

test("cours constant : pas de division par zéro", () => {
  expect(trace([["2024-01", 5], ["2024-02", 5]])).not.toMatch(/NaN/);
});

test("lecture de la réponse Yahoo : les mois sans cours sont écartés", () => {
  const rep = { chart: { result: [{ meta: { currency: "EUR" }, timestamp: [1704067200, 1706745600, 1709251200], indicators: { quote: [{ close: [10.123, null, 12] }] } }] } };
  expect(lireCours(rep)).toEqual({ devise: "EUR", points: [["2024-01", 10.12], ["2024-03", 12]] });
  expect(() => lireCours({})).toThrow();
});
