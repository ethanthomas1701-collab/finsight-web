import type { SupabaseClient } from "@supabase/supabase-js";
import { avecDelai } from "./delai";

type Cookies = { getAll(): { name: string }[]; delete(nom: string): unknown };

export async function deconnecter(ouvrir: () => Promise<SupabaseClient>, jar: Cookies): Promise<void> {
  try {
    // "local" : cet appareil seulement (par défaut, Supabase déconnecte tous les appareils).
    await avecDelai(ouvrir().then((client) => client.auth.signOut({ scope: "local" })));
  } catch {
    // Service en panne : les cookies sont tout de même effacés ci-dessous.
  }
  jar
    .getAll()
    .filter(({ name }) => /^sb-.+-auth-token/.test(name))
    .forEach(({ name }) => jar.delete(name));
}
