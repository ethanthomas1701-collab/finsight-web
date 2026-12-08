// Essai réel des règles d'accès. Ignoré tant que .env.local et .env.essai ne sont pas remplis.
// Les comptes d'essai restent hors de .env.local : OpenNext copie ce fichier dans le site publié.
import { existsSync } from "node:fs";
import { createClient, type SupabaseClient } from "@supabase/supabase-js";
import { describe, expect, test } from "vitest";

for (const fichier of [".env.local", ".env.essai"]) {
  if (existsSync(fichier)) process.loadEnvFile(fichier);
}
const env = process.env;
const pret = Boolean(
  env.NEXT_PUBLIC_SUPABASE_URL && env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY &&
  env.ESSAI_A_EMAIL && env.ESSAI_A_MDP && env.ESSAI_B_EMAIL && env.ESSAI_B_MDP,
);

// `npm run test:rls` doit échouer, et non ignorer les essais, si les fichiers manquent.
test.runIf(env.npm_lifecycle_event === "test:rls")("l'environnement d'essai est rempli", () => {
  expect(pret).toBe(true);
});

const REFUS = "42501"; // « permission denied » de PostgreSQL

async function connecter(email?: string, motDePasse?: string) {
  const client = createClient(env.NEXT_PUBLIC_SUPABASE_URL!, env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!, {
    auth: { persistSession: false },
  });
  if (!email) return { client, id: "00000000-0000-0000-0000-000000000000" };
  const { data, error } = await client.auth.signInWithPassword({ email, password: motDePasse! });
  if (error) throw error;
  return { client, id: data.user.id };
}

const compteA = () => connecter(env.ESSAI_A_EMAIL, env.ESSAI_A_MDP);
const compteB = () => connecter(env.ESSAI_B_EMAIL, env.ESSAI_B_MDP);
const lire = (client: SupabaseClient) => client.from("essai_acces").select("id, user_id, secret");

describe.skipIf(!pret)("règle d'accès sur essai_acces", () => {
  test("A lit exactement sa ligne", async () => {
    const { data, error } = await lire((await compteA()).client);
    expect(error).toBeNull();
    expect(data).toHaveLength(1);
  });

  test("B ne lit rien", async () => {
    const { data, error } = await lire((await compteB()).client);
    expect(error).toBeNull();
    expect(data).toEqual([]);
  });

  test("sans connexion, la lecture est refusée", async () => {
    const { error } = await lire((await connecter()).client);
    expect(error?.code).toBe(REFUS);
  });

  test.each([
    ["A", compteA],
    ["B", compteB],
    ["un visiteur anonyme", () => connecter()],
  ])("%s ne peut ni ajouter, ni modifier, ni supprimer", async (_nom, ouvrir) => {
    const proprietaire = (await compteA()).client;
    const avant = await lire(proprietaire);
    expect(avant.data).toHaveLength(1);
    const { client, id } = await ouvrir();
    const table = () => client.from("essai_acces");

    expect((await table().insert({ id: 999, user_id: id, secret: "intrus" })).error?.code).toBe(REFUS);
    expect((await table().update({ secret: "modifié" }).eq("id", avant.data![0].id)).error?.code).toBe(REFUS);
    expect((await table().delete().eq("id", avant.data![0].id)).error?.code).toBe(REFUS);

    expect((await lire(proprietaire)).data).toEqual(avant.data);
  });
});
