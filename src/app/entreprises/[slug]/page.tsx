import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import cours from "@/data/cours.json";
import resumes from "@/data/resumes.json";
import { CoursBoursier } from "@/components/CoursBoursier";
import { PoserQuestion } from "@/components/PoserQuestion";
import { Resume } from "@/components/Resume";
import { Signaux } from "@/components/Signaux";
import { SommaireFiche } from "@/components/SommaireFiche";
import { TableauComptes } from "@/components/TableauComptes";
import { moisFr, variationCours, type Cours } from "@/lib/cours";
import { ENTREPRISES, NOM_PAYS } from "@/lib/entreprises";
import { formater, formaterMontant, hauteurBarre } from "@/lib/format";
import { lienRapport } from "@/lib/rapports";
import { resumeDe, type Resumes } from "@/lib/resume-lecture";
import { evaluerRisques } from "@/lib/risques";
import { voisines } from "@/lib/voisines";

const FICHES = ENTREPRISES;
const RESUMES = resumes as Resumes;
const COURS = cours as unknown as Record<string, Cours>;
const SYMBOLE = { USD: "$", EUR: "€" } as const;
const NOM_DEVISE = { USD: "dollars", EUR: "euros" } as const;
const CARTE = "rounded-xs border border-trait bg-carte p-4";
const BOUTON = "inline-flex min-h-10 items-center rounded-xs border border-trait px-3.5 text-sm font-semibold hover:border-c2 hover:text-c2";

function Fait({ titre, valeur, mono = false }: { titre: string; valeur: string; mono?: boolean }) {
  return (
    <div className="border-b border-r border-trait px-3.5 py-2.5">
      <dt className="text-doux">{titre}</dt>
      <dd className={`font-semibold [overflow-wrap:anywhere] ${mono ? "font-mono" : ""}`}>{valeur}</dd>
    </div>
  );
}

// Seules les fiches connues existent : toute autre adresse répond 404.
export const dynamicParams = false;

export function generateStaticParams() {
  return FICHES.map(({ slug }) => ({ slug }));
}

export async function generateMetadata({ params }: PageProps<"/entreprises/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const fiche = FICHES.find((f) => f.slug === slug);
  return fiche ? { title: `${fiche.nom} · FinSight AI` } : {};
}

export default async function Fiche({ params }: PageProps<"/entreprises/[slug]">) {
  const { slug } = await params;
  const fiche = FICHES.find((f) => f.slug === slug);
  if (!fiche) notFound();

  const { exercices, anomalies } = fiche;
  const dernier = exercices[exercices.length - 1];
  const max = Math.max(0, ...exercices.flatMap((e) => [e.chiffreAffaires ?? 0, e.resultatNet ?? 0]));
  const milliards = (v: number | null) => formater(v === null ? null : v / 1e9, 0);
  const { precedente: avant, suivante: apres } = voisines(fiche.slug, FICHES);
  const resume = resumeDe(fiche.slug, RESUMES);
  const coursFiche = COURS[fiche.slug] ?? null;
  const variationBourse = coursFiche ? variationCours(coursFiche.points) : null;
  const dernierCours = coursFiche?.points[coursFiche.points.length - 1];
  const sourceHref =
    fiche.pays === "US"
      ? `https://www.sec.gov/cgi-bin/browse-edgar?action=getcompany&CIK=${fiche.cik.padStart(10, "0")}&type=10-K`
      : `https://www.info-financiere.gouv.fr/pages/recherche?q=${encodeURIComponent(fiche.cik)}&refine.subtype_of_information=Registration%20document`;
  const sourceLibelle =
    fiche.pays === "US" ? "Liste des rapports annuels déposés à la SEC" : "Liste des documents d'enregistrement universel déposés à l'AMF";
  const carte = resume && <Resume texte={resume.texte} genereLe={resume.genereLe} />;

  return (
    <main className="mx-auto flex w-full max-w-[1760px] flex-col gap-4 px-[var(--gut)] py-6">
      <nav aria-label="Fil d'Ariane" className="text-sm text-doux">
        <Link href="/entreprises" className="underline">Entreprises</Link>
        <span aria-hidden="true"> › </span>
        <span aria-current="page">{fiche.nom}</span>
      </nav>

      <header className={`${CARTE} flex flex-col gap-5 sm:p-5`}>
        <div className="flex flex-wrap items-start justify-between gap-x-8 gap-y-4">
          <div>
            <h1 className="text-3xl font-bold sm:text-4xl">{fiche.nom}</h1>
            <ul className="mt-3 flex flex-wrap gap-1.5 text-[0.8125rem] font-semibold">
              <li className="rounded-full bg-teinte px-2.5 py-1 text-c2">{NOM_PAYS[fiche.pays]}</li>
              <li className="rounded-full border border-trait px-2.5 py-1 text-doux">Montants en {NOM_DEVISE[fiche.devise]}</li>
              {fiche.financier && (
                <li className="rounded-full border border-trait px-2.5 py-1 text-doux">Signaux de risque non évaluables</li>
              )}
            </ul>
          </div>
          <div className="sm:text-right">
            {coursFiche && dernierCours && variationBourse !== null && (
              <>
                <p className="font-mono text-2xl font-bold tabular-nums">
                  {formater(dernierCours[1], 2)} {SYMBOLE[coursFiche.devise]}
                </p>
                <p className={`text-sm font-semibold ${variationBourse >= 0 ? "text-vert" : "text-rouge"}`}>
                  <span aria-hidden="true">{variationBourse >= 0 ? "▲ " : "▼ "}</span>
                  {variationBourse >= 0 ? "+" : "−"}{formater(Math.abs(variationBourse), 1)} % depuis {moisFr(coursFiche.points[0][0])}
                </p>
                <p className="text-xs text-doux">Dernière clôture mensuelle ({moisFr(dernierCours[0])})</p>
              </>
            )}
            <div className="mt-3 flex flex-wrap gap-2 sm:justify-end">
              <Link href={`/comparer?a=${fiche.slug}`} className={BOUTON}>Comparer</Link>
              <a href={`/api/export/${fiche.slug}`} className={BOUTON}>
                Exporter en CSV <span className="ml-2 text-xs font-normal text-doux">compte requis</span>
              </a>
            </div>
          </div>
        </div>
        <dl className="grid grid-cols-[repeat(auto-fit,minmax(10.5rem,1fr))] border-l border-t border-trait text-sm">
          {coursFiche && <Fait titre="Symbole" valeur={coursFiche.ticker} mono />}
          <Fait titre={fiche.pays === "US" ? "Identifiant SEC (CIK)" : "Code ISIN"} valeur={fiche.cik} mono />
          <Fait titre="Dernier exercice clos" valeur={dernier.dateFin.split("-").reverse().join("/")} mono />
          <Fait titre="Variations" valeur={`par rapport à ${dernier.annee - 1}`} />
          <div className="border-b border-r border-trait px-3.5 py-2.5">
            <dt className="text-doux">Source des comptes</dt>
            <dd>
              <a className="font-semibold text-c2 underline" href={sourceHref}>{fiche.pays === "US" ? "Dépôts à la SEC" : "Dépôts à l'AMF"}</a>
            </dd>
          </div>
        </dl>
      </header>

      <div className="grid gap-4 xl:grid-cols-[minmax(0,1fr)_21.5rem] 2xl:grid-cols-[12.5rem_minmax(0,1fr)_22.5rem]">
        <SommaireFiche resume={Boolean(resume)} cours={Boolean(coursFiche)} />

        {carte && <div className="xl:hidden">{carte}</div>}

        <div className="flex min-w-0 flex-col gap-4">
          <TableauComptes fiche={fiche} />

      <section id="evolution" className={CARTE}>
        <h2 className="text-lg font-bold">
          En {dernier.annee} : {formaterMontant(dernier.chiffreAffaires, fiche.devise)} de chiffre d&apos;affaires, résultat net de{" "}
          {formaterMontant(dernier.resultatNet, fiche.devise)}
        </h2>
        <p className="mt-2 text-sm text-doux">
          <span className="mr-1 inline-block size-2.5 bg-c1" />
          Chiffre d&apos;affaires (au-dessus)
          <span className="mr-1 ml-3 inline-block size-2.5 bg-c2" />
          Résultat net (en dessous) · Md{SYMBOLE[fiche.devise]}
        </p>
        {exercices.some((e) => lienRapport(fiche.cik, e.accession)) && (
          <p className="mt-1 text-sm text-doux">Chaque année renvoie au rapport annuel déposé à la SEC.</p>
        )}
        <ol
          className="mt-5 grid grid-cols-5 gap-2 sm:gap-5"
          aria-label={`Chiffre d'affaires et résultat net par exercice, en milliards d'${NOM_DEVISE[fiche.devise]}`}
        >
          {exercices.map((e) => (
            <li key={e.annee} className="flex flex-col items-center gap-1 font-mono text-xs tabular-nums sm:text-sm">
              <span className="font-bold"><span className="sr-only">Chiffre d&apos;affaires </span>{milliards(e.chiffreAffaires)}</span>
              <div className="relative h-48 w-full" aria-hidden="true">
                <div className="absolute inset-x-0 bottom-0 bg-c1" style={{ height: `${hauteurBarre(e.chiffreAffaires, max)}%` }} />
                <div className="absolute inset-x-0 bottom-0 bg-c2" style={{ height: `${hauteurBarre(e.resultatNet, max)}%` }} />
              </div>
              <span className="font-bold text-c2"><span className="sr-only">Résultat net </span>{milliards(e.resultatNet)}</span>
              {lienRapport(fiche.cik, e.accession) ? (
                <a
                  className="text-doux underline"
                  href={lienRapport(fiche.cik, e.accession) ?? undefined}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={`Rapport annuel ${e.annee} sur le site de la SEC (nouvel onglet)`}
                >
                  {e.annee}
                </a>
              ) : (
                <span className="text-doux">{e.annee}</span>
              )}
            </li>
          ))}
        </ol>
      </section>

          {coursFiche && <CoursBoursier cours={coursFiche} />}

          <div id="signaux">
            <Signaux signaux={evaluerRisques(fiche)} devise={fiche.devise} />
          </div>

          <section id="qualite" className={CARTE}>
            <h2 className="text-lg font-bold">Qualité des données</h2>
            {anomalies.length === 0 ? (
              <p>Aucune anomalie détectée sur les exercices affichés.</p>
            ) : (
              <ul>
                {anomalies.map((a) => (
                  <li key={`${a.annee}-${a.controle}`}>{a.annee} · {a.controle.replaceAll("_", " ")} : {a.detail}</li>
                ))}
              </ul>
            )}
          </section>

          <p id="sources" className={CARTE}>
            <a className="font-semibold text-c2 underline" href={sourceHref}>{sourceLibelle}</a>
          </p>
        </div>

        <aside aria-label="Résumé et questions" className="flex min-w-0 flex-col gap-4 xl:self-start">
          {carte && <div className="hidden xl:block">{carte}</div>}
          <PoserQuestion slug={fiche.slug} nom={fiche.nom} />
        </aside>
      </div>

      <nav aria-label="Autres entreprises" className="flex flex-wrap justify-between gap-3 text-sm font-semibold">
        <Link href={`/entreprises/${avant.slug}`} className="inline-flex min-h-11 items-center underline underline-offset-4">
          ← {avant.nom}
        </Link>
        <Link href={`/entreprises/${apres.slug}`} className="inline-flex min-h-11 items-center underline underline-offset-4">
          {apres.nom} →
        </Link>
      </nav>
    </main>
  );
}
