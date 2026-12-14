import Link from "next/link";
import { ApercuFiche } from "@/components/ApercuFiche";
import { CarteEntreprise } from "@/components/CarteEntreprise";
import { donneesApercu } from "@/lib/accueil";
import { resumer } from "@/lib/apercu";
import { ENTREPRISES } from "@/lib/entreprises";

const BOUTON = "inline-flex min-h-11 items-center justify-center rounded-xs px-5 font-semibold";

const ETAPES = [
  { titre: "Choisir une entreprise", texte: `Cherchez-la par son nom ou parcourez les ${ENTREPRISES.length} entreprises couvertes.` },
  { titre: "Lire les chiffres et les signaux", texte: "Chiffre d'affaires, marge, trésorerie, liquidité : sur cinq exercices, avec sept signaux de risque expliqués." },
  { titre: "Vérifier à la source", texte: "Chaque année renvoie au rapport officiel. Les anomalies sont signalées, jamais masquées." },
];

const A_LA_UNE = ["apple", "microsoft", "amazon", "alphabet", "lvmh", "hermes", "loreal", "schneider-electric"];

const GARANTIES = [
  { titre: "Des sources officielles", texte: "Rapports annuels déposés à la SEC pour les États-Unis et à l'AMF pour la France." },
  { titre: "Une méthode publique", texte: "Chaque formule et chaque seuil de risque est écrit sur la page Méthodologie." },
  { titre: "Les limites affichées", texte: "Une donnée absente s'affiche « — », jamais zéro. « Non évaluable » veut dire qu'on ne peut pas juger." },
];

export default function Accueil() {
  const apercu = donneesApercu(ENTREPRISES.find((f) => f.slug === "hermes") ?? ENTREPRISES[0]);
  const cartes = [...ENTREPRISES].filter((f) => A_LA_UNE.includes(f.slug)).sort((a, b) => a.nom.localeCompare(b.nom, "fr")).map(resumer);

  return (
    <main className="mx-auto flex w-full max-w-[1760px] flex-col gap-14 px-[var(--gut)] py-8 sm:py-12">
      <section className="grid items-center gap-8 lg:grid-cols-2">
        <div className="flex flex-col gap-5">
          <h1 className="text-4xl font-bold leading-tight sm:text-5xl">Comprenez une entreprise cotée en deux minutes.</h1>
          <p className="text-lg text-doux">Chaque chiffre renvoie à son rapport officiel.</p>
          <div className="flex flex-col gap-3 sm:flex-row">
            <Link href="/entreprises" className={`${BOUTON} bg-c2 text-white hover:opacity-90 dark:text-black`}>
              Voir les entreprises
            </Link>
            <Link href="/comparer" className={`${BOUTON} border border-trait bg-carte hover:border-c2`}>
              Comparer deux entreprises
            </Link>
          </div>
        </div>
        <ApercuFiche apercu={apercu} />
      </section>

      <section aria-labelledby="a-la-une" className="flex flex-col gap-4">
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <h2 id="a-la-une" className="text-2xl font-bold">Quelques entreprises à découvrir</h2>
          <Link href="/entreprises" className="text-sm font-semibold text-c2 underline underline-offset-4">
            Voir les {ENTREPRISES.length} entreprises
          </Link>
        </div>
        <ul className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {cartes.map((r) => (
            <li key={r.slug}>
              <CarteEntreprise resume={r} />
            </li>
          ))}
        </ul>
      </section>

      <section aria-labelledby="comment" className="flex flex-col gap-4">
        <h2 id="comment" className="text-2xl font-bold">Comment ça marche</h2>
        <ol className="grid gap-3 sm:grid-cols-3">
          {ETAPES.map((e, i) => (
            <li key={e.titre} className="flex flex-col gap-2 rounded-xs border border-trait bg-carte p-4">
              <span aria-hidden="true" className="flex size-8 items-center justify-center rounded-full bg-c1 font-mono font-bold text-black">
                {i + 1}
              </span>
              <h3 className="text-lg font-bold">{e.titre}</h3>
              <p className="text-sm text-doux">{e.texte}</p>
            </li>
          ))}
        </ol>
      </section>

      <section aria-labelledby="confiance" className="flex flex-col gap-4">
        <h2 id="confiance" className="text-2xl font-bold">Pourquoi se fier aux chiffres</h2>
        <ul className="grid gap-3 sm:grid-cols-3">
          {GARANTIES.map((g) => (
            <li key={g.titre} className="flex flex-col gap-1 border-l-4 border-c2 pl-4">
              <h3 className="font-bold">{g.titre}</h3>
              <p className="text-sm text-doux">{g.texte}</p>
            </li>
          ))}
        </ul>
        <p>
          <Link href="/methodologie" className="font-semibold text-c2 underline underline-offset-4">
            Lire la méthodologie
          </Link>
        </p>
      </section>
    </main>
  );
}
