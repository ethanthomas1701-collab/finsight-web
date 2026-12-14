import type { SupabaseClient } from "@supabase/supabase-js";

export type Acces = { etat: "ok"; texte: string } | { etat: "refuse" } | { etat: "indisponible" };

// L'utilisateur est vérifié auprès de Supabase avant toute lecture ; la règle RLS protège la table en plus.
export async function lireSecret(client: SupabaseClient): Promise<Acces> {
  try {
    const { data: session, error: erreurSession } = await client.auth.getUser();
    if (erreurSession && estUnePanne(erreurSession)) return { etat: "indisponible" };
    if (erreurSession || !session.user) return { etat: "refuse" };

    const { data, error } = await client.from("essai_acces").select("secret").limit(1);
    if (error) return { etat: "indisponible" };
    return data && data.length > 0 ? { etat: "ok", texte: data[0].secret } : { etat: "refuse" };
  } catch {
    return { etat: "indisponible" };
  }
}

function estUnePanne(erreur: { name?: string; status?: number }): boolean {
  return erreur.name === "AuthRetryableFetchError" || (erreur.status ?? 0) >= 500;
}

export async function connecter(client: SupabaseClient, email: string, motDePasse: string): Promise<"ok" | "refuse" | "trop" | "indisponible"> {
  try {
    const { error } = await client.auth.signInWithPassword({ email, password: motDePasse });
    if (!error) return "ok";
    if (error.status === 429) return "trop";
    return estUnePanne(error) ? "indisponible" : "refuse";
  } catch {
    return "indisponible";
  }
}

// Inscription : une adresse déjà inscrite répond comme une nouvelle (Supabase ne signale rien), pour ne pas révéler qui a un compte.
export async function inscrire(client: SupabaseClient, email: string, motDePasse: string): Promise<"ok" | "refuse" | "trop" | "indisponible"> {
  try {
    const { error } = await client.auth.signUp({ email, password: motDePasse });
    if (!error) return "ok";
    if (error.status === 429) return "trop";
    if (estUnePanne(error)) return "indisponible";
    return "refuse";
  } catch {
    return "indisponible";
  }
}
