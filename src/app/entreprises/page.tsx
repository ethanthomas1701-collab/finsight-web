import type { Metadata } from "next";
import Link from "next/link";
import { Mention } from "@/components/Mention";
import { ENTREPRISES, NOM_PAYS } from "@/lib/entreprises";
import { formaterMontant } from "@/lib/format";

export const metadata: Metadata = { title: "Entreprises · FinSight AI" };

const CARTE = "rounded-xs border border-trait bg-carte p-4";

export default function Entreprises() {
  return (
    <main className="mx-auto flex w-full max-w-5xl flex-col gap-4 px-4 py-6">
      <nav className="text-sm">
        <Link href="/" className="font-bold">FinSight AI</Link>
      </nav>
      <h1 className="text-3xl font-bold">Entreprises</h1>
      <p className="text-doux">Huit entreprises en accès libre, avec leurs cinq derniers exercices.</p>
      {(["US", "FR"] as const).map((pays) => (
        <section key={pays} aria-labelledby={`pays-${pays}`} className="flex flex-col gap-3">
          <h2 id={`pays-${pays}`} className="text-xl font-bold">{NOM_PAYS[pays]}</h2>
          <ul className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            {ENTREPRISES.filter((e) => e.pays === pays)
              .sort((a, b) => a.nom.localeCompare(b.nom, "fr"))
              .map((e) => {
                const dernier = e.exercices[e.exercices.length - 1];
                return (
                  <li key={e.slug}>
                    <Link href={`/entreprises/${e.slug}`} className={`${CARTE} block hover:border-c2`}>
                      <span className="text-lg font-bold">{e.nom}</span>
                      <span className="block text-sm text-doux">
                        Exercice {dernier.annee} · chiffre d&apos;affaires {formaterMontant(dernier.chiffreAffaires, e.devise)}
                      </span>
                    </Link>
                  </li>
                );
              })}
          </ul>
        </section>
      ))}
      <footer className="border-t border-trait pt-4">
        <Mention />
      </footer>
    </main>
  );
}
