import type { SupabaseClient } from "@supabase/supabase-js";
import { expect, test } from "vitest";
import { deconnecter } from "./deconnexion";

function jar() {
  const noms = new Set(["sb-abc-auth-token", "sb-abc-auth-token.0", "sb-abc-auth-token.1", "theme"]);
  return { noms, getAll: () => [...noms].map((name) => ({ name })), delete: (nom: string) => void noms.delete(nom) };
}
const client = (signOut: (options: unknown) => Promise<unknown>) => ({ auth: { signOut } }) as unknown as SupabaseClient;

test("cet appareil seulement est déconnecté", async () => {
  let recu: unknown;
  await deconnecter(async () => client(async (options) => { recu = options; return { error: null }; }), jar());
  expect(recu).toEqual({ scope: "local" });
});

test.each([
  ["service joignable", async () => client(async () => ({ error: null }))],
  ["service en panne", async () => client(async () => ({ error: { name: "AuthRetryableFetchError" } }))],
  ["configuration absente", async (): Promise<SupabaseClient> => { throw new Error("absente"); }],
])("%s : les cookies de session sont effacés, pas les autres", async (_nom, ouvrir) => {
  const cookies = jar();
  await deconnecter(ouvrir, cookies);
  expect([...cookies.noms]).toEqual(["theme"]);
});
