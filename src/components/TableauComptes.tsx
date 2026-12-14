import { lignesComptes } from "@/lib/comptes";
import type { Fiche } from "@/lib/entreprises";
import { lienRapport } from "@/lib/rapports";

// Une colonne par exercice (la dernière en relief), puis l'écart avec l'année d'avant.
export function TableauComptes({ fiche }: { fiche: Fiche }) {
  const { annees, lignes } = lignesComptes(fiche);
  const derniere = annees[annees.length - 1];
  return (
    <section id="comptes" className="rounded-xs border border-trait bg-carte p-4 sm:p-5">
      <h2 className="text-lg font-bold">Comptes sur {annees.length} exercices</h2>
      <div className="mt-3 overflow-x-auto">
        <table className="w-full min-w-[32rem] border-collapse text-[0.9375rem]">
          <thead>
            <tr className="text-sm text-doux">
              <th scope="col" className="sticky left-0 bg-carte px-3 py-2 text-left font-semibold">Indicateur</th>
              {fiche.exercices.map((e) => {
                const lien = lienRapport(fiche.cik, e.accession);
                return (
                  <th key={e.annee} scope="col" className={`px-3 py-2 text-right font-mono font-semibold tabular-nums ${e.annee === derniere ? "bg-teinte text-encre" : ""}`}>
                    {lien ? (
                      <a className="underline" href={lien} target="_blank" rel="noopener noreferrer" aria-label={`Rapport annuel ${e.annee} sur le site de la SEC (nouvel onglet)`}>
                        {e.annee}
                      </a>
                    ) : (
                      e.annee
                    )}
                  </th>
                );
              })}
              <th scope="col" className="px-3 py-2 text-right font-semibold">Écart {derniere}/{derniere - 1}</th>
            </tr>
          </thead>
          <tbody>
            {lignes.map((l) => (
              <tr key={l.cle} className="border-t border-trait">
                <th scope="row" className="sticky left-0 min-w-36 bg-carte px-3 py-2 text-left font-normal sm:min-w-0">
                  {l.libelle}
                  {l.unite && <span className="ml-1.5 text-xs text-doux">{l.unite}</span>}
                  <span className="hidden max-w-xs whitespace-normal text-xs text-doux sm:block">{l.aide}</span>
                </th>
                {l.valeurs.map((v, i) => (
                  <td key={i} className={`whitespace-nowrap px-3 py-2 text-right font-mono tabular-nums ${i === l.valeurs.length - 1 ? "bg-teinte font-bold" : ""}`}>
                    {v}
                  </td>
                ))}
                <td className={`whitespace-nowrap px-3 py-2 text-right font-mono text-sm font-semibold tabular-nums ${l.sens === "hausse" ? "text-vert" : l.sens === "baisse" ? "text-rouge" : "text-doux"}`}>
                  {l.sens && <span aria-hidden="true">{l.sens === "hausse" ? "▲ " : "▼ "}</span>}
                  {l.ecart}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <p className="mt-3 text-sm text-doux">Une donnée absente s&apos;affiche « — », jamais zéro.</p>
    </section>
  );
}
