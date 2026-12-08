import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { lireSecret, type Acces } from "@/lib/acces";
import { deconnecter } from "@/lib/deconnexion";
import { avecDelai } from "@/lib/delai";
import { creerClientServeur } from "@/lib/supabase";

async function seDeconnecter() {
  "use server";
  await deconnecter(creerClientServeur, await cookies());
  redirect("/connexion");
}

export default async function Compte() {
  await cookies(); // page calculée à chaque demande
  let acces: Acces;
  try {
    acces = await avecDelai(creerClientServeur().then(lireSecret));
  } catch {
    acces = { etat: "indisponible" };
  }
  if (acces.etat === "refuse") redirect("/connexion");

  return (
    <main className="mx-auto flex w-full max-w-2xl flex-col gap-4 px-4 py-16">
      <h1 className="text-2xl font-bold">Mon compte</h1>
      <p>{acces.etat === "ok" ? acces.texte : "Service momentanément indisponible. Réessayez dans quelques minutes."}</p>
      <form action={seDeconnecter}>
        <button type="submit" className="rounded border p-2 font-semibold">Se déconnecter</button>
      </form>
    </main>
  );
}
