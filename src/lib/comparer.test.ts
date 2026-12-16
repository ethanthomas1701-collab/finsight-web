import { expect, test } from "vitest";
import { base100, choisirInitial, comparer, INDICATEURS, serie, synthese } from "./comparer";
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

test("sept indicateurs proposés", () => {
  expect(INDICATEURS.map((i) => i.cle)).toEqual(["chiffreAffaires", "croissanceCa", "resultatNet", "margeNette", "freeCashFlow", "currentRatio", "passifSurCapitaux"]);
});

const ligne = (r: ReturnType<typeof synthese>, cle: string) => r.find((l) => l.cle === cle)!;

test("synthèse : dernier exercice de chacune, le taux le plus favorable est désigné", () => {
  const a = fiche("A", "USD", [exercice(2024), exercice(2025, { margeNette: 20, passifSurCapitaux: 4 })]);
  const b = fiche("B", "EUR", [exercice(2024, { margeNette: 12, passifSurCapitaux: 2 })]);
  const r = synthese(a, b);
  expect(ligne(r, "margeNette")).toMatchObject({ a: "20,0 %", b: "12,0 %", favori: "a" });
  expect(ligne(r, "passifSurCapitaux")).toMatchObject({ favori: "b" });
  expect(ligne(r, "chiffreAffaires")).toMatchObject({ a: "100,0 Md$", b: "100,0 Md€", favori: null });
});

test("synthèse : rien n'est désigné à égalité, sans donnée ou pour une banque", () => {
  const a = fiche("A", "USD", [exercice(2025, { margeNette: 10.01, currentRatio: null })]);
  const b = fiche("B", "USD", [exercice(2025)]);
  expect(ligne(synthese(a, b), "margeNette").favori).toBeNull();
  expect(ligne(synthese(a, b), "currentRatio").favori).toBeNull();
  const banque = { ...fiche("C", "USD", [exercice(2025, { margeNette: 30 })]), financier: true };
  expect(synthese(banque, b).every((l) => l.favori === null)).toBe(true);
});

test("synthèse : des capitaux propres négatifs ne rendent pas le ratio favorable", () => {
  const a = fiche("A", "USD", [exercice(2025, { capitauxPropres: -5, passifSurCapitaux: -3 })]);
  const b = fiche("B", "USD", [exercice(2025)]);
  expect(ligne(synthese(a, b), "passifSurCapitaux").favori).toBeNull();
});

test("barres : échelle commune, sauf montants en devises différentes", () => {
  const a = fiche("A", "USD", [exercice(2025, { chiffreAffaires: 200e9 })]);
  const b = fiche("B", "USD", [exercice(2025, { chiffreAffaires: 50e9, resultatNet: -5e9 })]);
  expect(serie(a, b, "chiffreAffaires").lignes[0]).toMatchObject({ a: { part: 100 }, b: { part: 25 } });
  expect(serie(a, b, "resultatNet").lignes[0].b).toMatchObject({ part: 50, negatif: true });
  const eur = { ...b, devise: "EUR" as const };
  expect(serie(a, eur, "chiffreAffaires")).toMatchObject({ echellesSeparees: true, lignes: [{ a: { part: 100 }, b: { part: 100 } }] });
});

test("base 100 : depuis la première période commune aux deux", () => {
  const r = base100([["2024-01", 50], ["2024-02", 60], ["2024-03", 75]], [["2024-02", 200], ["2024-03", 150]]);
  expect(r).toEqual([{ periode: "2024-02", a: 100, b: 100 }, { periode: "2024-03", a: 125, b: 75 }]);
  expect(base100([["2024", null], ["2025", 10]], [["2024", 5], ["2025", 8]])).toEqual([{ periode: "2025", a: 100, b: 100 }]);
  expect(base100([["2024", 1]], [["2025", 1]])).toEqual([]);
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

test("choix initial : les deux entreprises de l'adresse, si elles diffèrent", () => {
  expect(choisirInitial(slugs, "apple", "hermes")).toEqual({ a: "apple", b: "hermes" });
  expect(choisirInitial(slugs, "apple", "apple")).toEqual({ a: "apple", b: "alphabet" });
});

test("choix initial : A égale à la première → B est la deuxième, jamais la même", () => {
  expect(choisirInitial(slugs, "alphabet")).toEqual({ a: "alphabet", b: "amazon" });
});
