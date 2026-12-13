import { expect, test } from "vitest";
import { formater, formaterMontant, hauteurBarre, variationMontant, variationPoints } from "./format";

test("format français", () => {
  expect(formater(1234.56)).toBe("1 234,6");
  expect(formater(2.292, 2)).toBe("2,29");
  expect(formater(0)).toBe("0,0");
});
test("donnée absente", () => {
  expect(formater(null)).toBe("—");
  expect(formater(NaN)).toBe("—");
  expect(variationPoints(10.8, null)).toBe("—");
});
test("variation d'un taux en points", () => {
  expect(variationPoints(10.8, 9.3)).toBe("+1,5 point");
  expect(variationPoints(18.9, 20.7)).toBe("−1,8 point");
  expect(variationPoints(12, 9)).toBe("+3,0 points");
});
test("montant en milliards de dollars", () => {
  expect(formaterMontant(331839000000)).toBe("331,8 Md$");
  expect(formaterMontant(-2500000000)).toBe("−2,5 Md$");
  expect(formaterMontant(null)).toBe("—");
});
test("variation d'un montant", () => {
  expect(variationMontant(331839000000, 281724000000)).toBe("+50,1 Md$");
  expect(variationMontant(66987000000, 71611000000)).toBe("−4,6 Md$");
  expect(variationMontant(1, null)).toBe("—");
  expect(variationMontant(null, 1)).toBe("—");
});
test("hauteur de barre bornée", () => {
  expect(hauteurBarre(5, 10)).toBe(50);
  expect(hauteurBarre(-5, 10)).toBe(0);
  expect(hauteurBarre(null, 10)).toBe(0);
  expect(hauteurBarre(5, 0)).toBe(0);
});

test("montant en euros", () => {
  expect(formaterMontant(79184000000, "EUR")).toBe("79,2 Md€");
  expect(variationMontant(86153000000, 79184000000, "EUR")).toBe("+7,0 Md€");
  expect(formaterMontant(null, "EUR")).toBe("—");
});
