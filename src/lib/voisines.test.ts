import { expect, test } from "vitest";
import { voisines } from "./voisines";

const fiches = ["Schneider Electric", "Apple", "Alphabet", "Hermès", "L'Oréal", "LVMH", "Microsoft", "Amazon"].map((nom) => ({
  slug: nom.toLowerCase().replace(/[^a-z]+/g, "-"),
  nom,
}));
// Ordre alphabétique français : Alphabet, Amazon, Apple, Hermès, L'Oréal, LVMH, Microsoft, Schneider Electric

test("précédente et suivante, dans l'ordre alphabétique", () => {
  expect(voisines("amazon", fiches)).toEqual({
    precedente: { slug: "alphabet", nom: "Alphabet" },
    suivante: { slug: "apple", nom: "Apple" },
  });
});

test("la liste boucle aux deux bouts", () => {
  expect(voisines("alphabet", fiches).precedente.nom).toBe("Schneider Electric");
  expect(voisines("schneider-electric", fiches).suivante.nom).toBe("Alphabet");
});

test("entreprise inconnue : erreur claire", () => {
  expect(() => voisines("inconnue", fiches)).toThrow("inconnue");
});
