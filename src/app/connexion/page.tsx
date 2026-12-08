import { redirect } from "next/navigation";
import { avecDelai } from "@/lib/delai";
import { creerClientServeur } from "@/lib/supabase";

async function seConnecter(formulaire: FormData) {
  "use server";
  let reussi = false;
  try {
    const client = await creerClientServeur();
    const { error } = await avecDelai(client.auth.signInWithPassword({
      email: String(formulaire.get("email") ?? ""),
      password: String(formulaire.get("mot_de_passe") ?? ""),
    }));
    reussi = !error;
  } catch {
    reussi = false;
  }
  redirect(reussi ? "/compte" : "/connexion?erreur=1");
}

export default async function Connexion({ searchParams }: { searchParams: Promise<{ erreur?: string }> }) {
  const { erreur } = await searchParams;
  return (
    <main className="mx-auto flex w-full max-w-sm flex-col gap-4 px-4 py-16">
      <h1 className="text-2xl font-bold">Connexion</h1>
      {erreur && <p role="alert">Connexion impossible. Vérifiez vos informations.</p>}
      <form action={seConnecter} className="flex flex-col gap-3">
        <label className="flex flex-col gap-1">
          Adresse e-mail
          <input name="email" type="email" required autoComplete="email" className="rounded border p-2" />
        </label>
        <label className="flex flex-col gap-1">
          Mot de passe
          <input name="mot_de_passe" type="password" required autoComplete="current-password" className="rounded border p-2" />
        </label>
        <button type="submit" className="rounded border p-2 font-semibold">Se connecter</button>
      </form>
    </main>
  );
}
