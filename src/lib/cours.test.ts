import { expect, test } from "vitest";
import { HAUTEUR, LARGEUR, libelleDernierCours, trace, variationCours, type Point } from "./cours";
import { importer, lireCours } from "../../scripts/importer-cours.mjs";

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

test("mois en cours : on donne la date du cours, pas une clôture mensuelle", () => {
  expect(libelleDernierCours({ points: pts, releve: "2024-03-14" })).toBe("Cours du 14/03/2024");
});

test("mois terminé ou date inconnue : clôture mensuelle", () => {
  expect(libelleDernierCours({ points: pts, releve: "2024-04-02" })).toBe("Dernière clôture mensuelle (03/2024)");
  expect(libelleDernierCours({ points: pts })).toBe("Dernière clôture mensuelle (03/2024)");
});

test("lecture Yahoo : un seul point par mois (le plus récent) et la date du dernier cours", () => {
  const rep = { chart: { result: [{ meta: { currency: "USD", regularMarketTime: 1710432000 }, timestamp: [1709251200, 1710432000], indicators: { quote: [{ close: [11, 12] }] } }] } };
  expect(lireCours(rep)).toEqual({ devise: "USD", points: [["2024-03", 12]], releve: "2024-03-14" });
});

test("import : une entreprise en échec garde ses anciens cours", async () => {
  const ancien = { a: { ticker: "A", devise: "USD", points: [["2024-01", 1]] } };
  const neuf = { devise: "USD", points: [["2024-02", 2]] };
  const lire = async (ticker: string) => {
    if (ticker === "B") return neuf;
    throw new Error("HTTP 429");
  };
  const { sortie, echecs } = await importer({ a: "A", b: "B", c: "C" }, ancien, lire);
  expect(sortie).toEqual({ a: ancien.a, b: { ticker: "B", ...neuf } });
  expect(echecs).toEqual(["a : HTTP 429", "c : HTTP 429"]);
});
