import { expect, test } from "vitest";
import { avecDelai } from "./delai";

const apres = <T>(ms: number, valeur: T) => new Promise<T>((r) => setTimeout(() => r(valeur), ms));

test("une réponse dans les temps est rendue", async () => {
  expect(await avecDelai(apres(1, "ok"), 200)).toBe("ok");
});

test("un service muet est abandonné au bout du délai", async () => {
  await expect(avecDelai(apres(300, "trop tard"), 20)).rejects.toThrow("Délai dépassé");
});
