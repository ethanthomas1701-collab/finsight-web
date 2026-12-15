import Link from "next/link";
import type { Devise } from "@/lib/format";
import type { Signal } from "@/lib/risques";
import { ligneSignal } from "@/lib/signaux-texte";

// L'état est dit en toutes lettres et marqué d'une icône : la couleur ne porte jamais seule l'information.
const ICONE = { "Signalé": "▲", "Non signalé": "●", "Non évaluable": "○" } as const;

export function Signaux({ signaux, devise }: { signaux: Signal[]; devise: Devise }) {
  const lignes = signaux.map((s) => ({ cle: s.cle, ...ligneSignal(s, devise) }));
  return (
    <section className="verre p-5">
      <h2 className="text-lg font-bold">Signaux de risque · exercice {lignes[0]?.annee}</h2>
      <p className="mt-1 text-sm text-doux">
        Des repères calculés sur les comptes, pas un avis.{" "}
        <Link className="underline" href="/methodologie">
          Voir les seuils
        </Link>
        .
      </p>
      <ul className="mt-3 grid gap-x-10 lg:grid-cols-2">
        {lignes.map((l) => (
          <li key={l.cle} className="flex flex-wrap items-center justify-between gap-x-4 gap-y-1 border-b border-trait py-3">
            <div className="min-w-0">
              <p className="font-semibold">{l.titre}</p>
              <p className="text-sm text-doux">Seuil : {l.seuil}</p>
            </div>
            <p className="text-right text-sm">
              <span className="font-mono tabular-nums">{l.valeur}</span>
              <span className={`ml-3 inline-flex items-center gap-1.5 rounded-full border border-bord bg-white/5 px-3 py-1.5 text-xs font-semibold ${l.etat === "Signalé" ? "text-c2" : ""}`}>
                <span aria-hidden="true">{ICONE[l.etat]} </span>
                {l.etat}
              </span>
            </p>
          </li>
        ))}
      </ul>
    </section>
  );
}
