import { expect, test } from "vitest";
import type { SupabaseClient } from "@supabase/supabase-js";
import { lireSecret } from "./acces";

type Reponse = { data: unknown; error: unknown };
const connecte: Reponse = { data: { user: { id: "a" } }, error: null };

function faux(utilisateur: Reponse, lignes: Reponse | Error): SupabaseClient {
  return {
    auth: { getUser: async () => utilisateur },
    from: () => ({
      select: () => ({
        limit: async () => {
          if (lignes instanceof Error) throw lignes;
          return lignes;
        },
      }),
    }),
  } as unknown as SupabaseClient;
}

test("une ligne autorisée est rendue", async () => {
  const client = faux(connecte, { data: [{ secret: "x" }], error: null });
  expect(await lireSecret(client)).toEqual({ etat: "ok", texte: "x" });
});

test("aucune ligne : refusé", async () => {
  expect(await lireSecret(faux(connecte, { data: [], error: null }))).toEqual({ etat: "refuse" });
});

test("visiteur non connecté : refusé, même si la base répondait", async () => {
  const anonyme = { data: { user: null }, error: { name: "AuthSessionMissingError", status: 400 } };
  const client = faux(anonyme, { data: [{ secret: "x" }], error: null });
  expect(await lireSecret(client)).toEqual({ etat: "refuse" });
});

test("service de connexion injoignable : indisponible", async () => {
  const panne = { data: { user: null }, error: { name: "AuthRetryableFetchError", status: 0 } };
  expect(await lireSecret(faux(panne, { data: [], error: null }))).toEqual({ etat: "indisponible" });
});

test("erreur renvoyée par la base : indisponible", async () => {
  const client = faux(connecte, { data: null, error: { message: "panne" } });
  expect(await lireSecret(client)).toEqual({ etat: "indisponible" });
});

test("erreur réseau levée : indisponible", async () => {
  expect(await lireSecret(faux(connecte, new Error("réseau")))).toEqual({ etat: "indisponible" });
});
