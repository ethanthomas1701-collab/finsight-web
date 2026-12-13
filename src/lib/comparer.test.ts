import { expect, test } from "vitest";
import { choisirInitial, comparer, INDICATEURS } from "./comparer";
import type { Fiche } from "./entreprises";

const exercice = (annee: number, plus: Record<string, number | null> = {}) => ({
  annee, dateFin: `${annee}-12-31`, accession: null, chiffreAffaires: 100e9, resultatNet: 10e9,
  margeNette: 10, freeCashFlow: null, currentRatio: 1.5,
  capitauxPropres: 50e9, passifSurCapitaux: 1, croissanceCa: 5, ...plus,
});
const fiche = (nom: string, devise: "USD" | "EUR", exercices: ReturnType<typeof exercice>[]): Fiche => ({
  slug: nom.toLowerCase(), nom, pays: devise === "USD" ? "US" : "FR", financier: false, cik: "1", devise, exercices, anomalies: [],
});

test("une ligne par année de l'une ou l'autre entreprise, valeurs mises en forme", () => {
  const a = fiche("A", "USD", [exercice(2024), exercice(2025, { chiffreAffaires: 120e9 })]);
  const b = fiche("B", "EUR", [exercice(2025, { chiffreAffaires: 80.5e9 })]);
  const r = comparer(a, b, "chiffreAffaires");
  expect(r.lignes).toEqual([
    { annee: 2025, a: "120,0 Md$", b: "80,5 Md€" },
    { annee: 2024, a: "100,0 Md$", b: "—" },
  ]);
  expect(r.devisesDifferentes).toBe(true);
});

test("un taux n'a pas de devise : pas d'avertissement", () => {
  const a = fiche("A", "USD", [exercice(2025)]);
  const b = fiche("B", "EUR", [exercice(2025, { margeNette: 28.34 })]);
  const r = comparer(a, b, "margeNette");
  expect(r.lignes).toEqual([{ annee: 2025, a: "10,0 %", b: "28,3 %" }]);
  expect(r.devisesDifferentes).toBe(false);
});

test("ratio de liquidité à deux décimales, donnée absente en tiret", () => {
  const a = fiche("A", "USD", [exercice(2025, { currentRatio: 1.7846 })]);
  const b = fiche("B", "USD", [exercice(2025, { currentRatio: null })]);
  expect(comparer(a, b, "currentRatio").lignes).toEqual([{ annee: 2025, a: "1,78", b: "—" }]);
});

test("cinq indicateurs proposés", () => {
  expect(INDICATEURS.map((i) => i.cle)).toEqual(["chiffreAffaires", "resultatNet", "margeNette", "freeCashFlow", "currentRatio"]);
});


const slugs = ["alphabet", "amazon", "apple", "hermes"];

test("choix initial : l'entreprise demandée en A, une autre en B", () => {
  expect(choisirInitial(slugs, "hermes")).toEqual({ a: "hermes", b: "alphabet" });
});

test("choix initial : demande inconnue, vide ou absente → les deux premières", () => {
  expect(choisirInitial(slugs, "inconnue")).toEqual({ a: "alphabet", b: "amazon" });
  expect(choisirInitial(slugs, "")).toEqual({ a: "alphabet", b: "amazon" });
  expect(choisirInitial(slugs, null)).toEqual({ a: "alphabet", b: "amazon" });
});

test("choix initial : A égale à la première → B est la deuxième, jamais la même", () => {
  expect(choisirInitial(slugs, "alphabet")).toEqual({ a: "alphabet", b: "amazon" });
});
