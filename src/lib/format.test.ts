import { expect, test } from "vitest";
import { formater, variationPoints } from "./format";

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
