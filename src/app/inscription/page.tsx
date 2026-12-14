import type { Metadata } from "next";
import { getCloudflareContext } from "@opennextjs/cloudflare";
import Link from "next/link";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { inscrire } from "@/lib/acces";
import { avecDelai } from "@/lib/delai";
import { autoriserTentative } from "@/lib/limite";
import { creerClientServeur } from "@/lib/supabase";

export const metadata: Metadata = { title: "Créer un compte · FinSight AI" };

async function sInscrire(formulaire: FormData) {
  "use server";
  const email = String(formulaire.get("email") ?? "");
  const motDePasse = String(formulaire.get("mot_de_passe") ?? "");
  const ip = (await headers()).get("cf-connecting-ip");
  if (!(await autoriserTentative(getCloudflareContext().env.LIMITE_CONNEXION, ip, email))) {
    redirect("/inscription?erreur=trop");
  }
  if (motDePasse.length < 8) redirect("/inscription?erreur=refuse");
  let issue: Awaited<ReturnType<typeof inscrire>>;
  try {
    issue = await avecDelai(creerClientServeur().then((client) => inscrire(client, email, motDePasse)));
  } catch {
    issue = "indisponible";
  }
  redirect(issue === "ok" ? "/inscription?ok=1" : `/inscription?erreur=${issue}`);
}

const MESSAGES: Record<string, string> = {
  indisponible: "Service momentanément indisponible. Réessayez dans quelques minutes.",
  trop: "Trop de tentatives. Réessayez dans une minute.",
  refuse: "Inscription impossible. Vérifiez l'adresse e-mail et choisissez un mot de passe d'au moins 8 caractères.",
};

export default async function Inscription({ searchParams }: { searchParams: Promise<{ erreur?: string; ok?: string }> }) {
  const { erreur, ok } = await searchParams;
  return (
    <main className="mx-auto flex w-full max-w-sm flex-col gap-4 px-4 py-16">
      <h1 className="text-2xl font-bold">Créer un compte</h1>
      {ok ? (
        <p role="status">
          Si cette adresse peut être inscrite, un e-mail de confirmation vient de lui être envoyé. Ouvrez le lien qu&apos;il contient, puis{" "}
          <Link href="/connexion" className="font-semibold text-c2 underline">connectez-vous</Link>.
        </p>
      ) : (
        <>
          <p className="text-doux">Un compte permet de poser des questions à l&apos;IA et d&apos;exporter les chiffres en CSV.</p>
          {erreur && <p role="alert">{MESSAGES[erreur] ?? MESSAGES.refuse}</p>}
          <form action={sInscrire} className="flex flex-col gap-3">
            <label className="flex flex-col gap-1">
              Adresse e-mail
              <input name="email" type="email" required autoComplete="email" className="min-h-11 rounded-xs border border-trait bg-carte px-3" />
            </label>
            <label className="flex flex-col gap-1">
              Mot de passe (8 caractères au moins)
              <input name="mot_de_passe" type="password" required minLength={8} autoComplete="new-password" className="min-h-11 rounded-xs border border-trait bg-carte px-3" />
            </label>
            <button type="submit" className="min-h-11 rounded-xs bg-c2 px-4 font-semibold text-white dark:text-[#04120e]">Créer mon compte</button>
          </form>
        </>
      )}
      <p className="text-sm text-doux">
        Déjà un compte ? <Link href="/connexion" className="font-semibold text-c2 underline">Se connecter</Link>
      </p>
    </main>
  );
}
