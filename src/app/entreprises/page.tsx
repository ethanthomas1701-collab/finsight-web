import type { Metadata } from "next";
import { CarteEntreprise } from "@/components/CarteEntreprise";
import { resumer } from "@/lib/apercu";
import { ENTREPRISES, NOM_PAYS } from "@/lib/entreprises";

export const metadata: Metadata = { title: "Entreprises · FinSight AI" };

export default function Entreprises() {
  return (
    <main className="mx-auto flex w-full max-w-[1760px] flex-col gap-6 px-[var(--gut)] py-8">
      <header className="flex flex-col gap-2">
        <h1 className="text-3xl font-bold sm:text-4xl">Entreprises</h1>
        <p className="text-doux">{ENTREPRISES.length} entreprises, avec leurs cinq derniers exercices. Choisissez-en une pour voir ses chiffres, ses signaux et ses sources.</p>
      </header>
      {(["US", "FR"] as const).map((pays) => (
        <section key={pays} aria-labelledby={`pays-${pays}`} className="flex flex-col gap-3">
          <h2 id={`pays-${pays}`} className="text-xl font-bold">{NOM_PAYS[pays]}</h2>
          <ul className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4 2xl:grid-cols-6">
            {ENTREPRISES.filter((e) => e.pays === pays)
              .sort((a, b) => a.nom.localeCompare(b.nom, "fr"))
              .map((e) => (
                <li key={e.slug}>
                  <CarteEntreprise resume={resumer(e)} />
                </li>
              ))}
          </ul>
        </section>
      ))}
    </main>
  );
}
