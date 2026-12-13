import { expect, test } from "vitest";
import { estActif, LIENS } from "./navigation";

test("liens de la navigation, dans l'ordre", () => {
  expect(LIENS.map((l) => l.href)).toEqual(["/entreprises", "/comparer", "/methodologie"]);
});

test("un lien est actif sur sa page et sur ses sous-pages seulement", () => {
  expect(estActif("/entreprises", "/entreprises")).toBe(true);
  expect(estActif("/entreprises/hermes", "/entreprises")).toBe(true);
  expect(estActif("/entreprisesx", "/entreprises")).toBe(false);
  expect(estActif("/", "/entreprises")).toBe(false);
  expect(estActif("/comparer", "/entreprises")).toBe(false);
});
