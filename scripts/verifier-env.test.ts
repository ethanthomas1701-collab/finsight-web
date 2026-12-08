import { describe, expect, test } from "vitest";
import { variablesInterdites } from "./verifier-env.mjs";

const publique = `export const production = {"NEXT_PUBLIC_SUPABASE_URL":"u"};
export const development = {};
export const test = {};
`;

describe("contrôle des variables publiées", () => {
  test("des variables NEXT_PUBLIC_ seules passent", () => {
    expect(variablesInterdites(publique)).toEqual([]);
  });

  test("un secret est signalé par son nom, sans sa valeur", () => {
    const texte = publique.replace("export const test = {};", 'export const test = {"CLE_SECRETE":"abc"};');
    expect(variablesInterdites(texte)).toEqual(["CLE_SECRETE"]);
  });

  test("un fichier au format inattendu fait échouer", () => {
    expect(() => variablesInterdites("autre chose")).toThrow();
  });
});
