"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useState } from "react";
import { choisirInitial, comparer, INDICATEURS, type CleIndicateur } from "@/lib/comparer";
import type { Fiche } from "@/lib/entreprises";

const CHAMP = "champ min-h-11 px-4";

export function Comparateur({ fiches }: { fiches: Fiche[] }) {
  const depart = choisirInitial(fiches.map((f) => f.slug), useSearchParams().get("a"));
  const [a, setA] = useState(depart.a);
  const [b, setB] = useState(depart.b);
  const [cle, setCle] = useState<CleIndicateur>("chiffreAffaires");
  const ficheA = fiches.find((f) => f.slug === a) ?? fiches[0];
  const ficheB = fiches.find((f) => f.slug === b) ?? fiches[1];
  const { lignes, devisesDifferentes } = comparer(ficheA, ficheB, cle);

  const choix = (valeur: string, changer: (v: string) => void, nom: string) => (
    <label className="flex flex-col gap-1 text-sm font-semibold">
      {nom}
      <select className={CHAMP} value={valeur} onChange={(e) => changer(e.target.value)}>
        {fiches.map((f) => (
          <option key={f.slug} value={f.slug}>{f.nom}</option>
        ))}
      </select>
    </label>
  );

  return (
    <div className="flex flex-col gap-3">
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
        {choix(a, setA, "Première entreprise")}
        {choix(b, setB, "Seconde entreprise")}
        <label className="flex flex-col gap-1 text-sm font-semibold">
          Indicateur
          <select className={CHAMP} value={cle} onChange={(e) => setCle(e.target.value as CleIndicateur)}>
            {INDICATEURS.map((i) => (
              <option key={i.cle} value={i.cle}>{i.titre}</option>
            ))}
          </select>
        </label>
      </div>
      {a === b && <p className="text-sm text-doux">Choisissez deux entreprises différentes pour les comparer.</p>}
      {devisesDifferentes && (
        <p role="note" className="text-sm font-semibold text-doux">
          Ces montants ne sont pas dans la même devise et ne sont pas convertis : comparez plutôt un taux (marge nette,
          ratio de liquidité).
        </p>
      )}
      <table className="verre w-full border-separate border-spacing-0 overflow-hidden text-left font-mono tabular-nums">
        <caption className="px-4 py-3 text-left font-sans text-sm text-doux">
          {INDICATEURS.find((i) => i.cle === cle)?.titre}, par exercice
        </caption>
        <thead>
          <tr className="font-sans text-sm [&>*]:border-b [&>*]:border-trait">
            <th scope="col" className="px-4 py-3">Exercice</th>
            <th scope="col" className="px-4 py-3">{ficheA.nom}</th>
            <th scope="col" className="px-4 py-3">{ficheB.nom}</th>
          </tr>
        </thead>
        <tbody>
          {lignes.map((l) => (
            <tr key={l.annee} className="[&>*]:border-b [&>*]:border-trait last:[&>*]:border-0">
              <th scope="row" className="px-4 py-3 font-normal">{l.annee}</th>
              <td className="px-4 py-3">{l.a}</td>
              <td className="px-4 py-3">{l.b}</td>
            </tr>
          ))}
        </tbody>
      </table>
      <p className="text-sm text-doux">
        L&apos;exercice est l&apos;année fiscale de chaque entreprise : deux exercices d&apos;une même ligne ne se terminent pas
        forcément à la même date. Voir la <Link className="underline" href="/methodologie">méthodologie</Link>.
      </p>
    </div>
  );
}
