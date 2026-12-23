import { expect, test } from "vitest";
import { autoriserQuestion, autoriserTentative } from "./limite";

// Limiteur en mémoire : au plus `max` tentatives par clé.
function limiteur(max: number) {
  const compte = new Map<string, number>();
  return {
    limit: async ({ key }: { key: string }) => {
      compte.set(key, (compte.get(key) ?? 0) + 1);
      return { success: compte.get(key)! <= max };
    },
  };
}

test("la même adresse e-mail est bloquée, même depuis des réseaux différents et avec d'autres majuscules", async () => {
  const l = limiteur(2);
  expect(await autoriserTentative(l, "1.1.1.1", "a@b.fr")).toBe(true);
  expect(await autoriserTentative(l, "2.2.2.2", " A@B.fr ")).toBe(true);
  expect(await autoriserTentative(l, "3.3.3.3", "a@b.fr")).toBe(false);
});

test("le même réseau est bloqué, même avec des adresses e-mail différentes", async () => {
  const l = limiteur(2);
  await autoriserTentative(l, "1.1.1.1", "a@b.fr");
  await autoriserTentative(l, "1.1.1.1", "c@d.fr");
  expect(await autoriserTentative(l, "1.1.1.1", "e@f.fr")).toBe(false);
});

test("limiteur absent ou en panne : la connexion reste possible (Supabase garde ses propres limites)", async () => {
  expect(await autoriserTentative(undefined, "1.1.1.1", "a@b.fr")).toBe(true);
  const enPanne = { limit: async () => { throw new Error("panne"); } };
  expect(await autoriserTentative(enPanne, null, "a@b.fr")).toBe(true);
});

test("questions : un même réseau est bloqué, sans bloquer les autres", async () => {
  const parIp = limiteur(2);
  expect(await autoriserQuestion(parIp, limiteur(10), "1.1.1.1")).toBe(true);
  expect(await autoriserQuestion(parIp, limiteur(10), "1.1.1.1")).toBe(true);
  expect(await autoriserQuestion(parIp, limiteur(10), "1.1.1.1")).toBe(false);
  expect(await autoriserQuestion(parIp, limiteur(10), "2.2.2.2")).toBe(true);
});

test("questions : la limite globale bloque même des réseaux différents", async () => {
  const globale = limiteur(2);
  await autoriserQuestion(limiteur(5), globale, "1.1.1.1");
  await autoriserQuestion(limiteur(5), globale, "2.2.2.2");
  expect(await autoriserQuestion(limiteur(5), globale, "3.3.3.3")).toBe(false);
});

test("questions : un réseau bloqué ne consomme pas la limite globale", async () => {
  const parIp = limiteur(1);
  const globale = limiteur(2);
  for (let i = 0; i < 5; i++) await autoriserQuestion(parIp, globale, "1.1.1.1");
  expect(await autoriserQuestion(parIp, globale, "2.2.2.2")).toBe(true);
});

test("questions : limiteur en panne refuse (accès public payant), limiteur absent laisse passer (développement)", async () => {
  const enPanne = { limit: async () => { throw new Error("panne"); } };
  expect(await autoriserQuestion(enPanne, limiteur(5), "1.1.1.1")).toBe(false);
  expect(await autoriserQuestion(limiteur(5), enPanne, "1.1.1.1")).toBe(false);
  expect(await autoriserQuestion(undefined, undefined, null)).toBe(true);
});
