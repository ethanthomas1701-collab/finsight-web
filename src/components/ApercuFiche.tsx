import Link from "next/link";
import type { Apercu } from "@/lib/accueil";

const SYMBOLE = { USD: "$", EUR: "€" } as const;
const ICONE: Record<string, string> = { "Signalé": "▲", "Non signalé": "●", "Non évaluable": "○" };

export function ApercuFiche({ apercu }: { apercu: Apercu }) {
  const unite = `Md${SYMBOLE[apercu.devise]}`;
  return (
    <section
      aria-labelledby="apercu-titre"
      className="flex flex-col gap-4 rounded-xs border border-trait bg-carte p-5 shadow-md"
    >
      <header>
        <p className="text-xs font-semibold uppercase tracking-wide text-doux">Aperçu d&apos;une fiche</p>
        <h2 id="apercu-titre" className="text-xl font-bold">
          {apercu.nom} · exercice {apercu.annee}
        </h2>
      </header>

      <div>
        <p className="text-sm text-doux">Chiffre d&apos;affaires par exercice, en {unite}</p>
        <ol
          className="mt-2 grid h-28 grid-cols-5 items-end gap-2 font-mono text-xs tabular-nums"
          aria-label={`Chiffre d'affaires de ${apercu.nom} par exercice, en milliards`}
        >
          {apercu.barres.map((b) => (
            <li key={b.annee} className="flex h-full flex-col justify-end gap-1 text-center">
              <span className="font-bold">{b.valeur}</span>
              <span
                className="block w-full rounded-t-xs bg-c1"
                style={{ height: `${Math.max(b.hauteur, b.valeur === "—" ? 0 : 3)}%` }}
                aria-hidden="true"
              />
              <span className="text-doux">{b.annee}</span>
            </li>
          ))}
        </ol>
      </div>

      <div>
        <p className="text-sm text-doux">Trois des sept signaux de risque</p>
        <ul className="mt-1 divide-y divide-trait text-sm">
          {apercu.signaux.map((s) => (
            <li key={s.titre} className="flex items-baseline justify-between gap-3 py-1.5">
              <span>{s.titre}</span>
              <span className="whitespace-nowrap font-semibold">
                <span aria-hidden="true">{ICONE[s.etat]} </span>
                {s.etat}
              </span>
            </li>
          ))}
        </ul>
      </div>

      <Link href={`/entreprises/${apercu.slug}`} className="font-semibold text-c2 underline underline-offset-4">
        Ouvrir la fiche
      </Link>
    </section>
  );
}
