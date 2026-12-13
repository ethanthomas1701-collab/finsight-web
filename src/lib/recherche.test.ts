import { expect, test } from "vitest";
import { chercher, normaliser, type Cible } from "./recherche";

const noms = ["Alphabet", "Amazon", "Apple", "Hermès", "L'Oréal", "LVMH", "Microsoft", "Schneider Electric"];
const cibles: Cible[] = noms.map((nom) => ({
  slug: nom.toLowerCase().normalize("NFD").replace(/[^a-z]+/g, "-"),
  nom,
  pays: ["Hermès", "L'Oréal", "LVMH", "Schneider Electric"].includes(nom) ? "FR" : "US",
}));
const noms_de = (r: Cible[]) => r.map((c) => c.nom);

test("accents, casse et apostrophes sont ignorés", () => {
  expect(normaliser("L’Oréal")).toBe(normaliser("l'oreal"));
  expect(normaliser("  Schneider   Electric ")).toBe("schneider electric");
});

test("trouve par début de nom, sans tenir compte des accents ni de la casse", () => {
  expect(noms_de(chercher(cibles, "herm"))).toEqual(["Hermès"]);
  expect(noms_de(chercher(cibles, "HERMES"))).toEqual(["Hermès"]);
  expect(noms_de(chercher(cibles, "l'oreal"))).toEqual(["L'Oréal"]);
  expect(noms_de(chercher(cibles, "l’oréal"))).toEqual(["L'Oréal"]);
});

test("les noms qui commencent par la requête passent avant ceux qui la contiennent", () => {
  expect(noms_de(chercher(cibles, "a"))).toEqual(["Alphabet", "Amazon", "Apple", "L'Oréal"]);
});

test("trouve aussi un mot au milieu du nom", () => {
  expect(noms_de(chercher(cibles, "electric"))).toEqual(["Schneider Electric"]);
});

test("requête vide ou sans correspondance : aucun résultat", () => {
  expect(chercher(cibles, "")).toEqual([]);
  expect(chercher(cibles, "   ")).toEqual([]);
  expect(chercher(cibles, "zzz")).toEqual([]);
});
