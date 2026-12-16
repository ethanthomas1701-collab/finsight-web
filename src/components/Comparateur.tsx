"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useState } from "react";
import { COULEUR_A, COULEUR_B, CourbeComparee } from "@/components/CourbeComparee";
import { base100, choisirInitial, INDICATEURS, serie, synthese } from "@/lib/comparer";
import { moisFr, type Cours } from "@/lib/cours";
import type { Fiche } from "@/lib/entreprises";
import { evaluerRisques } from "@/lib/risques";
import { ligneSignal } from "@/lib/signaux-texte";

const CHAMP = "champ min-h-11 px-4";
const CELLULE = "px-3 py-3 align-top sm:px-4";
const LIGNE = "[&>*]:border-b [&>*]:border-trait last:[&>*]:border-0";

export function Comparateur({ fiches, cours }: { fiches: Fiche[]; cours: Record<string, Cours> }) {
  const adresse = useSearchParams();
  const depart = choisirInitial(fiches.map((f) => f.slug), adresse.get("a"), adresse.get("b"));
  const [{ a, b }, setChoix] = useState(depart);
  const ficheA = fiches.find((f) => f.slug === a) ?? fiches[0];
  const ficheB = fiches.find((f) => f.slug === b) ?? fiches[1];
  const noms: [string, string] = [ficheA.nom, ficheB.nom];

  // L'adresse suit le choix : la comparaison affichée peut être partagée.
  const choisir = (suivant: { a: string; b: string }) => {
    setChoix(suivant);
    window.history.replaceState(null, "", `?a=${suivant.a}&b=${suivant.b}`);
  };

  const choix = (valeur: string, changer: (v: string) => void, nom: string) => (
    <label className="flex min-w-0 flex-col gap-1 text-sm font-semibold">
      {nom}
      <select className={CHAMP} value={valeur} onChange={(e) => changer(e.target.value)}>
        {fiches.map((f) => (
          <option key={f.slug} value={f.slug}>{f.nom}</option>
        ))}
      </select>
    </label>
  );

  const entetes = (premiere: string) => (
    <thead>
      <tr className="font-sans text-sm [&>*]:border-b [&>*]:border-trait">
        <th scope="col" className={CELLULE}>{premiere}</th>
        {[ficheA, ficheB].map((f, k) => (
          <th key={k} scope="col" className={CELLULE}>
            <Link className="underline underline-offset-4" href={`/entreprises/${f.slug}`}>{f.nom}</Link>
            <span className="block text-xs font-normal text-doux">exercice {Math.max(...f.exercices.map((e) => e.annee))}</span>
          </th>
        ))}
      </tr>
    </thead>
  );

  const revenus = (f: Fiche) => f.exercices.map((e): [string, number | null] => [String(e.annee), e.chiffreAffaires]);
  const coursA = cours[ficheA.slug];
  const coursB = cours[ficheB.slug];
  const signauxB = evaluerRisques(ficheB);
  const signaux = evaluerRisques(ficheA).map((s, k) => ({ a: ligneSignal(s, ficheA.devise), b: ligneSignal(signauxB[k], ficheB.devise) }));

  return (
    <div className="flex flex-col gap-8">
      <div className="grid grid-cols-1 items-end gap-3 sm:grid-cols-[1fr_auto_1fr]">
        {choix(a, (v) => choisir({ a: v, b }), "Première entreprise")}
        <button type="button" className="btn justify-center" onClick={() => choisir({ a: b, b: a })}>
          Inverser
        </button>
        {choix(b, (v) => choisir({ a, b: v }), "Seconde entreprise")}
      </div>
      {a === b && <p className="text-sm text-doux">Choisissez deux entreprises différentes pour les comparer.</p>}
      {ficheA.devise !== ficheB.devise && (
        <p role="note" className="text-sm font-semibold text-doux">
          Les montants sont dans des devises différentes et ne sont pas convertis : comparez plutôt les taux et les courbes en base 100.
        </p>
      )}

      <section aria-labelledby="synthese" className="flex flex-col gap-3">
        <h2 id="synthese" className="text-2xl font-bold">En un coup d&apos;œil</h2>
        <table className="verre w-full table-fixed border-separate border-spacing-0 overflow-hidden text-left">
          {entetes("Indicateur")}
          <tbody>
            {synthese(ficheA, ficheB).map((l) => (
              <tr key={l.cle} className={LIGNE}>
                <th scope="row" className={`${CELLULE} text-sm font-normal text-doux`}>{l.titre}</th>
                {(["a", "b"] as const).map((cle) => (
                  <td key={cle} className={`${CELLULE} font-mono tabular-nums ${l.favori === cle ? "font-bold text-c2" : ""}`}>
                    {l[cle]}
                    {l.favori === cle && (
                      <span className="block font-sans text-xs font-semibold">
                        <span aria-hidden="true">✓ </span>plus favorable
                      </span>
                    )}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
        <p className="text-sm text-doux">
          « Plus favorable » ne porte que sur un taux, sur le dernier exercice, hors banques et assurances. Ce n&apos;est pas un avis.
        </p>
      </section>

      <section aria-labelledby="trajectoires" className="flex flex-col gap-3">
        <h2 id="trajectoires" className="text-2xl font-bold">Trajectoires</h2>
        <div className="grid grid-cols-1 gap-3 lg:grid-cols-2">
          <CourbeComparee
            titre="Cours en bourse, base 100"
            aide="100 au premier mois commun. Seule l'évolution se compare, pas le prix."
            points={base100(coursA?.points ?? [], coursB?.points ?? [])}
            noms={noms}
            libelle={moisFr}
          />
          <CourbeComparee
            titre="Chiffre d'affaires, base 100"
            aide="100 au premier exercice commun : qui a le plus grandi."
            points={base100(revenus(ficheA), revenus(ficheB))}
            noms={noms}
            libelle={(annee) => annee}
          />
        </div>
      </section>

      <section aria-labelledby="exercices" className="flex flex-col gap-3">
        <h2 id="exercices" className="text-2xl font-bold">Exercice par exercice</h2>
        <p className="flex flex-wrap gap-x-5 gap-y-1 text-sm">
          {noms.map((nom, k) => (
            <span key={k} className="inline-flex items-center gap-2">
              <span aria-hidden="true" className="size-3 rounded-sm" style={{ background: k === 0 ? COULEUR_A : COULEUR_B }} />
              {nom}
            </span>
          ))}
        </p>
        <div className="grid grid-cols-1 gap-3 md:grid-cols-2 xl:grid-cols-3">
          {INDICATEURS.map((i) => {
            const s = serie(ficheA, ficheB, i.cle);
            return (
              <section key={i.cle} className="verre p-5">
                <h3 className="font-bold">{i.titre}</h3>
                {s.echellesSeparees && <p className="text-xs text-doux">Chaque entreprise à sa propre échelle.</p>}
                <ul className="mt-3 flex flex-col gap-3">
                  {s.lignes.map((l) => (
                    <li key={l.annee} className="grid grid-cols-[2.75rem_1fr] items-center gap-x-2">
                      <span className="font-mono text-xs text-doux">{l.annee}</span>
                      <div className="flex min-w-0 flex-col gap-0.5">
                        {(["a", "b"] as const).map((cle, k) => (
                          <div key={cle} className="flex items-center gap-2">
                            <div className="h-2 min-w-0 flex-1">
                              <div
                                className="h-full rounded-r"
                                style={{
                                  width: `${l[cle].part}%`,
                                  // Une valeur négative est creuse : la forme le dit, pas seulement la couleur.
                                  background: l[cle].negatif ? "transparent" : k === 0 ? COULEUR_A : COULEUR_B,
                                  border: l[cle].negatif ? "1px solid var(--rouge)" : undefined,
                                }}
                              />
                            </div>
                            <span className="w-24 shrink-0 text-right font-mono text-xs tabular-nums">
                              <span className="sr-only">{noms[k]} : </span>
                              {l[cle].texte}
                            </span>
                          </div>
                        ))}
                      </div>
                    </li>
                  ))}
                </ul>
              </section>
            );
          })}
        </div>
      </section>

      <section aria-labelledby="signaux" className="flex flex-col gap-3">
        <h2 id="signaux" className="text-2xl font-bold">Signaux de risque</h2>
        <table className="verre w-full table-fixed border-separate border-spacing-0 overflow-hidden text-left text-sm">
          {entetes("Signal")}
          <tbody>
            {signaux.map(({ a: sa, b: sb }) => (
              <tr key={sa.titre} className={LIGNE}>
                <th scope="row" className={`${CELLULE} font-normal text-doux [overflow-wrap:anywhere]`}>{sa.titre}</th>
                {[sa, sb].map((s, k) => (
                  <td key={k} className={CELLULE}>
                    <span className={s.etat === "Signalé" ? "font-semibold text-c2" : ""}>
                      <span aria-hidden="true">{s.etat === "Signalé" ? "▲ " : s.etat === "Non signalé" ? "● " : "○ "}</span>
                      {s.etat}
                    </span>
                    <span className="block font-mono text-xs tabular-nums text-doux">{s.valeur}</span>
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </section>

      <p className="text-sm text-doux">
        L&apos;exercice est l&apos;année fiscale de chaque entreprise : deux exercices de la même année ne se terminent pas
        forcément à la même date. Voir la <Link className="underline" href="/methodologie">méthodologie</Link>.
      </p>
    </div>
  );
}
