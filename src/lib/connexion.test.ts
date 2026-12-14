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

import { inscrire } from "./acces";

const fauxInscription = (error: unknown) =>
  ({ auth: { signUp: async () => ({ error }) } }) as unknown as SupabaseClient;

test.each([
  ["inscription acceptée", null, "ok"],
  ["mot de passe trop faible ou adresse refusée", { name: "AuthApiError", status: 422 }, "refuse"],
  ["trop de demandes", { name: "AuthApiError", status: 429 }, "trop"],
  ["service injoignable", { name: "AuthRetryableFetchError", status: 0 }, "indisponible"],
])("inscription : %s", async (_nom, erreur, attendu) => {
  expect(await inscrire(fauxInscription(erreur), "a@b.fr", "motdepasse1")).toBe(attendu);
});
