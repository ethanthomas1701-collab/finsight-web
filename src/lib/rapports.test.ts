import { expect, test } from "vitest";
import { lienRapport } from "./rapports";

test("lien vers la page du dépôt SEC du rapport annuel", () => {
  expect(lienRapport("789019", "0000950170-25-100235")).toBe(
    "https://www.sec.gov/Archives/edgar/data/789019/000095017025100235/0000950170-25-100235-index.htm",
  );
});

test("numéro absent ou mal formé : pas de lien", () => {
  expect(lienRapport("789019", null)).toBeNull();
  expect(lienRapport("789019", "../x")).toBeNull();
  expect(lienRapport("78/9", "0000950170-25-100235")).toBeNull();
});
