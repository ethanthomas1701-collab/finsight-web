import type { Metadata } from "next";
import Link from "next/link";
import { Mention } from "@/components/Mention";

export const metadata: Metadata = { title: "Méthodologie · FinSight AI" };

const CARTE = "rounded-xs border border-trait bg-carte p-4";

export default function Methodologie() {
  return (
    <main className="mx-auto flex w-full max-w-3xl flex-col gap-3 px-4 py-6">
      <nav className="text-sm">
        <Link href="/" className="font-bold">FinSight AI</Link>
      </nav>
      <h1 className="text-3xl font-bold">Méthodologie</h1>

      <section className={CARTE}>
        <h2 className="text-lg font-bold">Sources</h2>
        <ul className="mt-2 list-disc pl-5">
          <li>
            États-Unis : rapports annuels (formulaire 10-K) déposés à la SEC, lus dans les données XBRL publiées par
            l&apos;autorité. Chaque année de la fiche renvoie à son rapport.
          </li>
          <li>
            France : rapports annuels déposés à l&apos;AMF au format ESEF (normes IFRS). Chaque fiche renvoie à la liste de
            ses documents d&apos;enregistrement universel sur le site de l&apos;AMF.
          </li>
        </ul>
        <p className="mt-2 text-sm text-doux">
          Les données sont récupérées et mises à jour à la main : une fiche peut ne pas montrer le dernier rapport publié.
        </p>
      </section>

      <section className={CARTE}>
        <h2 className="text-lg font-bold">Formules</h2>
        <ul className="mt-2 list-disc pl-5">
          <li>Chiffre d&apos;affaires et résultat net : repris tels que publiés.</li>
          <li>Marge nette = résultat net ÷ chiffre d&apos;affaires.</li>
          <li>Free cash flow = flux de trésorerie opérationnel − investissements (acquisitions d&apos;immobilisations).</li>
          <li>Ratio de liquidité (current ratio) = actifs courants ÷ passifs courants.</li>
        </ul>
        <p className="mt-2 text-sm text-doux">
          Un indicateur reste vide (« — ») dès qu&apos;une donnée de son calcul manque. Il n&apos;est jamais remplacé par zéro.
        </p>
      </section>

      <section className={CARTE}>
        <h2 className="text-lg font-bold">Limites</h2>
        <ul className="mt-2 list-disc pl-5">
          <li>Un exercice est l&apos;année fiscale de l&apos;entreprise, pas forcément l&apos;année civile : Microsoft clôt en juin, Apple en septembre.</li>
          <li>Les montants sont dans la devise de l&apos;entreprise (dollars ou euros), sans conversion. Comparer deux devises demande de la prudence.</li>
          <li>Les normes comptables diffèrent entre les États-Unis (US GAAP) et la France (IFRS) : deux entreprises ne sont pas toujours comparables poste à poste.</li>
          <li>Le free cash flow n&apos;est pas disponible pour les entreprises françaises dans nos données.</li>
          <li>Les exercices anciens sont parfois incomplets (par exemple un bilan absent).</li>
        </ul>
      </section>

      <section className={CARTE}>
        <h2 className="text-lg font-bold">Contrôles de qualité</h2>
        <p className="mt-2">
          Chaque fiche affiche les anomalies détectées sur les exercices montrés : année manquante, donnée absente, marge
          ou croissance au-delà de 100 %, passif supérieur à l&apos;actif, ratio de liquidité extrême. Un contrôle ne corrige rien : il
          signale, pour qu&apos;on vérifie la source avant de conclure.
        </p>
      </section>

      <footer className="border-t border-trait pt-4">
        <Mention />
      </footer>
    </main>
  );
}
