import { expect, test } from "vitest";
import { corpsRequete, nettoyerQuestion, repondre, validerReponse } from "./question";

const faits = ["Entreprise : Hermès. Montants en euros.", "2025 : chiffre d'affaires 15,2 Md€ ; marge nette 30,1 %"];

test("question : espaces nettoyés, trop courte ou trop longue refusée, non-texte refusé", () => {
  expect(nettoyerQuestion("  Quelle   est la marge ?  ")).toBe("Quelle est la marge ?");
  expect(nettoyerQuestion("ok")).toBeNull();
  expect(nettoyerQuestion("a".repeat(301))).toBeNull();
  expect(nettoyerQuestion(42)).toBeNull();
});

test("réponse : un nombre qui n'est pas dans les faits est refusé", () => {
  expect(validerReponse("La marge nette est de 30,1 %.", faits)).toEqual([]);
  expect(validerReponse("La marge nette est de 31 %.", faits)).toContain("nombre absent des faits : 31");
});

test("réponse : conseil, anglais, vide ou trop longue refusés", () => {
  expect(validerReponse("Il faut acheter ce titre.", faits).join()).toMatch(/mot interdit : acheter/);
  expect(validerReponse("The margin is high.", faits).join()).toMatch(/langue/);
  expect(validerReponse("  ", faits)).toEqual(["réponse vide"]);
  expect(validerReponse("mot ".repeat(121), faits).join()).toMatch(/longueur/);
});

test("repondre : corrige au second essai en renvoyant les problèmes au modèle", async () => {
  const vus: string[][] = [];
  const reponses = ["Marge de 99 %.", "La marge nette est de 30,1 %."];
  const r = await repondre(faits, "Marge ?", async (_f, _q, p) => (vus.push(p), reponses[vus.length - 1]));
  expect(r).toEqual({ texte: "La marge nette est de 30,1 %." });
  expect(vus[0]).toEqual([]);
  expect(vus[1]).toEqual(["nombre absent des faits : 99"]);
});

test("repondre : échec après les essais, rien n'est publié", async () => {
  const r = await repondre(faits, "Marge ?", async () => "Marge de 99 %.", 2);
  expect(r).toEqual({ echec: ["nombre absent des faits : 99"] });
});

test("requête à Claude : réflexion désactivée, elle compterait dans les 400 tokens de la réponse", () => {
  const corps = corpsRequete("Faits : …");
  expect(corps.thinking).toEqual({ type: "disabled" });
  expect(corps.messages).toEqual([{ role: "user", content: "Faits : …" }]);
});
