import Link from "next/link";
import type { Resume } from "@/lib/apercu";

const NOM_PAYS = { US: "États-Unis", FR: "France" } as const;

export function CarteEntreprise({ resume }: { resume: Resume }) {
  return (
    <Link
      href={`/entreprises/${resume.slug}`}
      className="group flex h-full flex-col gap-3 verre p-5 hover:bg-white/10"
    >
      <span className="flex items-baseline justify-between gap-2">
        <span className="text-lg font-bold group-hover:text-c2">{resume.nom}</span>
        <span className="text-xs text-doux">{NOM_PAYS[resume.pays]}</span>
      </span>
      <dl className="grid grid-cols-2 gap-x-3 gap-y-1 font-mono text-sm tabular-nums">
        <div>
          <dt className="font-sans text-xs text-doux">Chiffre d&apos;affaires</dt>
          <dd className="font-bold">{resume.chiffreAffaires}</dd>
        </div>
        <div>
          <dt className="font-sans text-xs text-doux">Marge nette</dt>
          <dd className="font-bold">{resume.margeNette}</dd>
        </div>
      </dl>
      <span className="mt-auto text-xs text-doux">
        Exercice {resume.annee} · {resume.signaux}
      </span>
    </Link>
  );
}
