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
import type { Cours } from "@/lib/cours";
import { ENTREPRISES, NOM_PAYS } from "@/lib/entreprises";
import { formater, formaterMontant, hauteurBarre, variationMontant, variationPoints } from "@/lib/format";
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

function Chiffre({ titre, valeur, variation, aide }: { titre: string; valeur: string; variation: string; aide: string }) {
  const sens = variation.startsWith("+") ? "hausse" : variation.startsWith("−") ? "baisse" : null;
  return (
    <div className={CARTE}>
      <h2 className="text-sm font-semibold text-doux">{titre}</h2>
      <p className="whitespace-nowrap font-mono text-xl font-bold tabular-nums sm:text-2xl">{valeur}</p>
      <p className={`text-sm font-semibold ${sens === "hausse" ? "text-vert" : sens === "baisse" ? "text-rouge" : "text-doux"}`}>
        {sens && <span aria-hidden="true">{sens === "hausse" ? "▲ " : "▼ "}</span>}
        {variation}
      </p>
      <p className="mt-2 text-sm text-doux">{aide}</p>
    </div>
  );
}

export default async function Fiche({ params }: PageProps<"/entreprises/[slug]">) {
  const { slug } = await params;
  const fiche = FICHES.find((f) => f.slug === slug);
  if (!fiche) notFound();

  const { exercices, anomalies } = fiche;
  const dernier = exercices[exercices.length - 1];
  // Comparer seulement à l'année juste avant : un exercice manquant donne « — ».
  const precedent = exercices.find((e) => e.annee === dernier.annee - 1);
  const max = Math.max(0, ...exercices.flatMap((e) => [e.chiffreAffaires ?? 0, e.resultatNet ?? 0]));
  const milliards = (v: number | null) => formater(v === null ? null : v / 1e9, 0);
  const { precedente: avant, suivante: apres } = voisines(fiche.slug, FICHES);
  const resume = resumeDe(fiche.slug, RESUMES);

  return (
    <main className="mx-auto flex w-full max-w-5xl flex-col gap-4 px-4 py-6">
      <nav aria-label="Fil d'Ariane" className="text-sm text-doux">
        <Link href="/entreprises" className="underline">Entreprises</Link>
        <span aria-hidden="true"> › </span>
        <span aria-current="page">{fiche.nom}</span>
      </nav>

      <header className={CARTE}>
        <h1 className="text-3xl font-bold">{fiche.nom}</h1>
        <p>Exercice {dernier.annee}, clos le {dernier.dateFin.split("-").reverse().join("/")} · montants en {NOM_DEVISE[fiche.devise]} · {NOM_PAYS[fiche.pays]}</p>
        <p className="text-sm text-doux">Variations par rapport à l&apos;exercice {dernier.annee - 1}.</p>
        <p className="mt-3">
          <Link
            href={`/comparer?a=${fiche.slug}`}
            className="inline-flex min-h-11 items-center rounded-xs border border-trait px-4 font-semibold hover:border-c2"
          >
            Comparer avec une autre entreprise
          </Link>
        </p>
      </header>

      {resume && <Resume texte={resume.texte} genereLe={resume.genereLe} />}

      <SommaireFiche />

      <div id="chiffres" className="grid grid-cols-2 gap-3 md:grid-cols-4">
        <Chiffre
          titre="Chiffre d'affaires"
          valeur={formaterMontant(dernier.chiffreAffaires, fiche.devise)}
          variation={variationMontant(dernier.chiffreAffaires, precedent?.chiffreAffaires ?? null, fiche.devise)}
          aide="Tout ce que l'entreprise a vendu sur l'exercice."
        />
        <Chiffre
          titre="Résultat net"
          valeur={formaterMontant(dernier.resultatNet, fiche.devise)}
          variation={variationMontant(dernier.resultatNet, precedent?.resultatNet ?? null, fiche.devise)}
          aide="Ce qui reste après toutes les charges : bénéfice ou perte."
        />
        <Chiffre
          titre="Marge nette"
          valeur={dernier.margeNette === null ? "—" : `${formater(dernier.margeNette)} %`}
          variation={variationPoints(dernier.margeNette, precedent?.margeNette ?? null)}
          aide="La part des ventes qui devient du bénéfice."
        />
        <Chiffre
          titre="Free cash flow"
          valeur={formaterMontant(dernier.freeCashFlow, fiche.devise)}
          variation={variationMontant(dernier.freeCashFlow, precedent?.freeCashFlow ?? null, fiche.devise)}
          aide={
            dernier.freeCashFlow === null
              ? "Non disponible pour cette entreprise dans nos données."
              : "L'argent dégagé après les investissements."
          }
        />
      </div>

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

      {COURS[fiche.slug] && <CoursBoursier cours={COURS[fiche.slug]} />}

      <section className={CARTE}>
        <p className="text-sm font-bold text-doux">Liquidité</p>
        <h2 className="text-lg font-bold">
          {dernier.currentRatio === null
            ? "Ratio de liquidité : —"
            : `Les actifs à court terme couvrent ${formater(dernier.currentRatio, 2)} fois les dettes à court terme.`}
        </h2>
        <p className="mt-2 text-sm text-doux">
          Exercice {dernier.annee}, contre {formater(precedent?.currentRatio ?? null, 2)} en {dernier.annee - 1}.
        </p>
      </section>

      <div id="signaux">
        <Signaux signaux={evaluerRisques(fiche)} devise={fiche.devise} />
      </div>

      <PoserQuestion slug={fiche.slug} nom={fiche.nom} />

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
        {fiche.pays === "US" ? (
          <a
            className="font-semibold text-c2 underline"
            href={`https://www.sec.gov/cgi-bin/browse-edgar?action=getcompany&CIK=${fiche.cik.padStart(10, "0")}&type=10-K`}
          >
            Liste des rapports annuels déposés à la SEC
          </a>
        ) : (
          <a
            className="font-semibold text-c2 underline"
            href={`https://www.info-financiere.gouv.fr/pages/recherche?q=${encodeURIComponent(fiche.cik)}&refine.subtype_of_information=Registration%20document`}
          >
            Liste des documents d&apos;enregistrement universel déposés à l&apos;AMF
          </a>
        )}
      </p>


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
