import type { SupabaseClient } from "@supabase/supabase-js";
import { expect, test } from "vitest";
import { connecter } from "./acces";

const faux = (error: unknown) =>
  ({ auth: { signInWithPassword: async () => ({ error }) } }) as unknown as SupabaseClient;

test.each([
  ["identifiants acceptés", null, "ok"],
  ["mauvais mot de passe", { name: "AuthApiError", status: 400 }, "refuse"],
  ["service injoignable", { name: "AuthRetryableFetchError", status: 0 }, "indisponible"],
  ["erreur du service", { name: "AuthApiError", status: 500 }, "indisponible"],
  ["trop de demandes", { name: "AuthApiError", status: 429 }, "trop"],
])("%s", async (_nom, erreur, attendu) => {
  expect(await connecter(faux(erreur), "a@b.fr", "x")).toBe(attendu);
});
