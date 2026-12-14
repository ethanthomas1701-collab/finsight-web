// Évolution du cours de clôture mensuel sur cinq ans (tracé SVG, sans script côté navigateur).
import { HAUTEUR, LARGEUR, moisFr, trace, variationCours, type Cours } from "@/lib/cours";
import { formater } from "@/lib/format";

const SYMBOLE = { USD: "$", EUR: "€" } as const;

export function CoursBoursier({ cours }: { cours: Cours }) {
  const { points, devise } = cours;
  const variation = variationCours(points);
  if (variation === null) return null;
  const dernier = points[points.length - 1];
  const plusHaut = points.reduce((m, p) => (p[1] > m[1] ? p : m));
  const plusBas = points.reduce((m, p) => (p[1] < m[1] ? p : m));
  const hausse = variation >= 0;
  const resume = `Cours de ${cours.ticker} de ${moisFr(points[0][0])} à ${moisFr(dernier[0])} : ${formater(points[0][1], 2)} à ${formater(dernier[1], 2)} ${SYMBOLE[devise]}.`;

  return (
    <section id="cours" className="rounded-xs border border-trait bg-carte p-4">
      <h2 className="text-lg font-bold">
        Cours en bourse : {formater(dernier[1], 2)} {SYMBOLE[devise]}
      </h2>
      <p className={`text-sm font-semibold ${hausse ? "text-vert" : "text-rouge"}`}>
        <span aria-hidden="true">{hausse ? "▲ " : "▼ "}</span>
        {hausse ? "+" : "−"}{formater(Math.abs(variation), 1)} % depuis {moisFr(points[0][0])}
      </p>
      <svg
        role="img"
        aria-label={resume}
        viewBox={`0 0 ${LARGEUR} ${HAUTEUR}`}
        preserveAspectRatio="none"
        className="mt-4 h-48 w-full overflow-visible"
      >
        <polyline points={trace(points)} fill="none" stroke="var(--c2)" strokeWidth="2.5" vectorEffect="non-scaling-stroke" strokeLinejoin="round" />
      </svg>
      <div className="mt-2 flex justify-between font-mono text-xs tabular-nums text-doux">
        <span>{moisFr(points[0][0])}</span>
        <span>{moisFr(dernier[0])}</span>
      </div>
      <p className="mt-3 text-sm text-doux">
        Plus haut : {formater(plusHaut[1], 2)} {SYMBOLE[devise]} ({moisFr(plusHaut[0])}) · plus bas : {formater(plusBas[1], 2)} {SYMBOLE[devise]} ({moisFr(plusBas[0])}).
        Clôtures mensuelles ({cours.ticker}), source Yahoo Finance. Le cours ne dit rien de la solidité de l&apos;entreprise.
      </p>
    </section>
  );
}
