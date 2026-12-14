import { getCloudflareContext } from "@opennextjs/cloudflare";
import { headers } from "next/headers";
import Link from "next/link";
import { redirect } from "next/navigation";
import { connecter } from "@/lib/acces";
import { avecDelai } from "@/lib/delai";
import { autoriserTentative } from "@/lib/limite";
import { creerClientServeur } from "@/lib/supabase";

async function seConnecter(formulaire: FormData) {
  "use server";
  const email = String(formulaire.get("email") ?? "");
  const ip = (await headers()).get("cf-connecting-ip");
  if (!(await autoriserTentative(getCloudflareContext().env.LIMITE_CONNEXION, ip, email))) {
    redirect("/connexion?erreur=trop");
  }
  let issue: Awaited<ReturnType<typeof connecter>>;
  try {
    issue = await avecDelai(
      creerClientServeur().then((client) =>
        connecter(client, email, String(formulaire.get("mot_de_passe") ?? "")),
      ),
    );
  } catch {
    issue = "indisponible";
  }
  redirect(issue === "ok" ? "/compte" : `/connexion?erreur=${issue}`);
}

export default async function Connexion({ searchParams }: { searchParams: Promise<{ erreur?: string }> }) {
  const { erreur } = await searchParams;
  return (
    <main className="mx-auto flex w-full max-w-sm flex-col gap-4 px-4 py-16">
      <h1 className="text-2xl font-bold">Connexion</h1>
      {erreur && (
        <p role="alert">
          {erreur === "indisponible"
            ? "Service momentanément indisponible. Réessayez dans quelques minutes."
            : erreur === "trop"
              ? "Trop de tentatives. Réessayez dans une minute."
              : "Connexion impossible. Vérifiez vos informations."}
        </p>
      )}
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
      <p className="text-sm text-doux">
        Pas encore de compte ? <Link href="/inscription" className="font-semibold text-c2 underline">Créer un compte</Link>
      </p>
    </main>
  );
}
