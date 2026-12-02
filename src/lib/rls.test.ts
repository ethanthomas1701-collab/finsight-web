// Essai réel des règles d'accès. Ignoré tant que .env.local et .env.essai ne sont pas remplis.
// Les comptes d'essai restent hors de .env.local : OpenNext copie ce fichier dans le site publié.
import { existsSync } from "node:fs";
import { createClient } from "@supabase/supabase-js";
import { describe, expect, test } from "vitest";

for (const fichier of [".env.local", ".env.essai"]) {
  if (existsSync(fichier)) process.loadEnvFile(fichier);
}
const env = process.env;
const pret = Boolean(
  env.NEXT_PUBLIC_SUPABASE_URL && env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY &&
  env.ESSAI_A_EMAIL && env.ESSAI_A_MDP && env.ESSAI_B_EMAIL && env.ESSAI_B_MDP,
);

async function lignes(email?: string, motDePasse?: string) {
  const client = createClient(env.NEXT_PUBLIC_SUPABASE_URL!, env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!, {
    auth: { persistSession: false },
  });
  if (email) {
    const { error } = await client.auth.signInWithPassword({ email, password: motDePasse! });
    if (error) throw error;
  }
  return client.from("essai_acces").select("secret");
}

describe.skipIf(!pret)("règle d'accès sur essai_acces", () => {
  test("A lit exactement sa ligne", async () => {
    const { data, error } = await lignes(env.ESSAI_A_EMAIL, env.ESSAI_A_MDP);
    expect(error).toBeNull();
    expect(data).toHaveLength(1);
  });

  test("B ne lit rien", async () => {
    const { data, error } = await lignes(env.ESSAI_B_EMAIL, env.ESSAI_B_MDP);
    expect(error).toBeNull();
    expect(data).toEqual([]);
  });

  test("sans connexion, rien n'est lu", async () => {
    const { data } = await lignes();
    expect(data ?? []).toEqual([]);
  });
});
