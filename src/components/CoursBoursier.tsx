"use client";
// Évolution du cours de clôture mensuel : tracé SVG à la taille réelle de la carte, périodes au choix,
// lecture d'un mois au survol, au toucher ou aux flèches du clavier.
import { useEffect, useMemo, useRef, useState } from "react";
import { libelleDernierCours, moisFr, type Cours } from "@/lib/cours";
import { formater } from "@/lib/format";

const SYMBOLE = { USD: "$", EUR: "€" } as const;
const MOIS = ["janv.", "févr.", "mars", "avr.", "mai", "juin", "juil.", "août", "sept.", "oct.", "nov.", "déc."];
const NBSP = " ";
const MARGE = { haut: 8, bas: 26, droite: 64 };
const HAUTEUR = 300;

const libelleMois = (m: string) => `${MOIS[Number(m.split("-")[1]) - 1]} ${m.split("-")[0]}`;
const pct = (v: number) => `${v >= 0 ? "+" : "−"}${formater(Math.abs(v), 1)}${NBSP}%`;

// Pas « rond » de la graduation verticale (1, 2, 5 ou 10 fois une puissance de dix).
function pas(min: number, max: number) {
  const brut = (max - min) / 4 || 1;
  const p = 10 ** Math.floor(Math.log10(brut));
  const r = brut / p;
  return (r < 1.5 ? 1 : r < 3 ? 2 : r < 7 ? 5 : 10) * p;
}

export function CoursBoursier({ cours }: { cours: Cours }) {
  const { points, devise, ticker } = cours;
  const sym = SYMBOLE[devise];
  const total = points.length;
  const periodes = [
    { n: 12, libelle: "1 an" },
    { n: 36, libelle: "3 ans" },
    { n: total - 1, libelle: `${Math.round((total - 1) / 12)} ans` },
  ].filter((p, i, tous) => p.n >= 2 && p.n <= total - 1 && tous.findIndex((q) => q.n === p.n) === i);
  const [nb, setNb] = useState(total - 1);
  const [actif, setActif] = useState<number | null>(null);
  const [largeur, setLargeur] = useState(0);
  const boite = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = boite.current;
    if (!el) return;
    const mesurer = () => setLargeur(el.clientWidth);
    mesurer();
    const obs = new ResizeObserver(mesurer);
    obs.observe(el);
    return () => obs.disconnect();
  }, []);

  const serie = useMemo(() => points.slice(total - 1 - nb), [points, total, nb]);
  const n = serie.length;
  const valeurs = serie.map((p) => p[1]);
  const imx = valeurs.indexOf(Math.max(...valeurs));
  const imn = valeurs.indexOf(Math.min(...valeurs));
  const dernier = serie[n - 1];
  const variation = serie[0][1] === 0 ? 0 : (dernier[1] / serie[0][1] - 1) * 100;
  const prixLibelle = (v: number) => `${formater(v, 2)}${NBSP}${sym}`;
  const entier = (v: number) => `${formater(v, 0)}${NBSP}${sym}`;
  const hausse = variation >= 0;

  // Échelle : marge d'une demi-graduation au-dessus et au-dessous pour loger les étiquettes.
  const pa = pas(Math.min(...valeurs), Math.max(...valeurs));
  const mn = Math.floor((Math.min(...valeurs) - pa * 0.6) / pa) * pa;
  const mx = Math.ceil((Math.max(...valeurs) + pa * 0.6) / pa) * pa;
  const zoneL = largeur - MARGE.droite;
  const X = (i: number) => (zoneL * i) / (n - 1);
  const Y = (v: number) => MARGE.haut + (HAUTEUR - MARGE.haut - MARGE.bas) * (1 - (v - mn) / (mx - mn));
  const graduations: number[] = [];
  for (let v = mn; v <= mx + 1e-6; v += pa) graduations.push(v);
  const ligne = serie.map((p, i) => `${i ? "L" : "M"}${X(i).toFixed(1)} ${Y(p[1]).toFixed(1)}`).join(" ");
  const bas = HAUTEUR - MARGE.bas;

  const repere = (i: number) => {
    const [a, m] = serie[i][0].split("-");
    return nb > 12 ? (m === "01" ? a : null) : Number(m) % 3 === 1 ? `${MOIS[Number(m) - 1]} ${a.slice(2)}` : null;
  };

  const resume = `Cours de ${ticker} de ${moisFr(serie[0][0])} à ${moisFr(dernier[0])} : ${formater(serie[0][1], 2)} à ${formater(dernier[1], 2)} ${sym}.`;
  const indexSouris = (x: number) => Math.max(0, Math.min(n - 1, Math.round((x / zoneL) * (n - 1))));
  const ia = actif !== null ? Math.min(actif, n - 1) : null;

  return (
    <section id="cours" className="verre p-5">
      <div className="flex flex-wrap items-end justify-between gap-x-6 gap-y-3">
        <div>
          <h2 className="text-lg font-bold">Cours en bourse</h2>
          <p className="mt-1.5 flex items-baseline gap-3">
            <strong className="font-mono text-3xl font-bold tracking-tight">{prixLibelle(dernier[1])}</strong>
            <span className={`text-sm font-semibold ${hausse ? "text-vert" : "text-rouge"}`}>
              <span aria-hidden="true">{hausse ? "▲ " : "▼ "}</span>
              {pct(variation)} depuis {moisFr(serie[0][0])}
            </span>
          </p>
        </div>
        {periodes.length > 1 && (
          <div role="group" aria-label="Période affichée" className="inline-flex gap-0.5 rounded-full border border-bord bg-black/25 p-[3px]">
            {periodes.map((p) => (
              <button
                key={p.n}
                type="button"
                aria-pressed={nb === p.n}
                onClick={() => {
                  setNb(p.n);
                  setActif(null);
                }}
                className={`inline-flex min-h-8 min-w-11 items-center justify-center rounded-full px-3.5 text-[0.8125rem] font-semibold ${
                  nb === p.n ? "bg-white/10 text-encre shadow-[inset_0_1px_0_var(--reflet)]" : "text-doux hover:text-encre"
                }`}
              >
                {p.libelle}
              </button>
            ))}
          </div>
        )}
      </div>

      <div
        ref={boite}
        role="img"
        aria-label={`${resume} Survolez le graphique ou utilisez les flèches pour lire un mois.`}
        tabIndex={0}
        className="relative mt-4 touch-pan-y"
        style={{ height: HAUTEUR }}
        onPointerMove={(e) => setActif(indexSouris(e.clientX - e.currentTarget.getBoundingClientRect().left))}
        onPointerLeave={() => setActif(null)}
        onBlur={() => setActif(null)}
        onKeyDown={(e) => {
          if (e.key === "ArrowLeft") {
            e.preventDefault();
            setActif(ia === null ? n - 1 : Math.max(0, ia - 1));
          } else if (e.key === "ArrowRight") {
            e.preventDefault();
            setActif(ia === null ? n - 1 : Math.min(n - 1, ia + 1));
          } else if (e.key === "Escape") setActif(null);
        }}
      >
        {largeur > MARGE.droite + 40 && (
          <svg width={largeur} height={HAUTEUR} viewBox={`0 0 ${largeur} ${HAUTEUR}`} aria-hidden="true" className="block overflow-visible">
            <defs>
              <linearGradient id={`fond-${ticker}`} x1="0" y1="0" x2="0" y2="1">
                <stop offset="0" stopColor="#4fe0b8" stopOpacity="0.22" />
                <stop offset="1" stopColor="#4fe0b8" stopOpacity="0" />
              </linearGradient>
            </defs>
            {graduations.map((v) => (
              <g key={v}>
                <line x1={0} x2={zoneL} y1={Y(v)} y2={Y(v)} stroke="rgba(255,255,255,0.08)" />
                <text x={zoneL + 10} y={Y(v) + 4} className="fill-doux font-mono text-[11px]">{formater(v, 0)}</text>
              </g>
            ))}
            {serie.map((p, i) => {
              const r = repere(i);
              return r ? (
                <g key={p[0]}>
                  <line x1={X(i)} x2={X(i)} y1={MARGE.haut} y2={bas} stroke="rgba(255,255,255,0.08)" strokeDasharray="2 4" />
                  <text x={X(i)} y={HAUTEUR - 6} textAnchor={i === 0 ? "start" : "middle"} className="fill-doux font-mono text-[11px]">{r}</text>
                </g>
              ) : null;
            })}
            <path d={`${ligne} L${X(n - 1)} ${bas} L0 ${bas} Z`} fill={`url(#fond-${ticker})`} />
            <path d={ligne} fill="none" stroke="var(--c2)" strokeWidth="2" strokeLinejoin="round" strokeLinecap="round" />
            {[
              { i: imx, nom: "Haut", dy: -30 },
              { i: imn, nom: "Bas", dy: 10 },
            ].map(({ i, nom, dy }) => {
              const x = X(i);
              const y = Y(valeurs[i]);
              const texte = `${nom} ${entier(valeurs[i])}`;
              const w = texte.length * 6.6 + 16;
              const bx = Math.min(Math.max(x - w / 2, 0), zoneL - w);
              return (
                <g key={nom}>
                  <circle cx={x} cy={y} r={3.5} fill="var(--fond)" stroke="var(--c2)" strokeWidth="2" />
                  <rect x={bx} y={y + dy} width={w} height={20} rx={10} fill="rgba(255,255,255,0.12)" stroke="rgba(255,255,255,0.2)" />
                  <text x={bx + w / 2} y={y + dy + 14} textAnchor="middle" className="fill-encre font-mono text-[11px] font-semibold">{texte}</text>
                </g>
              );
            })}
            <line x1={0} x2={zoneL} y1={Y(dernier[1])} y2={Y(dernier[1])} stroke="rgba(255,255,255,0.35)" strokeDasharray="3 4" />
            <rect x={zoneL + 2} y={Y(dernier[1]) - 10} width={MARGE.droite - 4} height={20} rx={10} fill="#4fe0b8" />
            <text x={zoneL + MARGE.droite / 2} y={Y(dernier[1]) + 4} textAnchor="middle" className="font-mono text-[11px] font-bold" fill="#04120e">{formater(dernier[1], 0)}</text>
            {ia !== null && (
              <g>
                <line x1={X(ia)} x2={X(ia)} y1={MARGE.haut} y2={bas} stroke="rgba(255,255,255,0.35)" strokeDasharray="3 4" />
                <circle cx={X(ia)} cy={Y(valeurs[ia])} r={5} fill="var(--fond)" stroke="var(--c2)" strokeWidth="2" />
              </g>
            )}
          </svg>
        )}
        {ia !== null && largeur > 0 && (
          <div
            aria-hidden="true"
            className="pointer-events-none absolute min-w-[9.5rem] -translate-x-1/2 -translate-y-[125%] whitespace-nowrap rounded-2xl border border-bord bg-[rgba(8,18,16,0.9)] px-3.5 py-2.5 text-[0.8125rem] shadow-[0_10px_24px_-10px_rgba(0,0,0,0.8)] backdrop-blur-lg"
            style={{ left: Math.min(Math.max(X(ia), 90), Math.max(90, zoneL - 80)), top: Math.max(Y(valeurs[ia]), 80) }}
          >
            <span className="text-doux">{libelleMois(serie[ia][0])}</span>
            <b className="block font-mono text-base font-bold">{prixLibelle(valeurs[ia])}</b>
            <span className="text-doux">
              {ia > 0 && `Mois : ${pct((valeurs[ia] / valeurs[ia - 1] - 1) * 100)} · `}Période : {pct((valeurs[ia] / valeurs[0] - 1) * 100)}
            </span>
          </div>
        )}
      </div>

      <dl className="mt-3.5 grid grid-cols-[repeat(auto-fit,minmax(8rem,1fr))] gap-2.5">
        {[
          ["Début de période", prixLibelle(serie[0][1])],
          ["Plus haut", prixLibelle(valeurs[imx])],
          ["Plus bas", prixLibelle(valeurs[imn])],
          ["Amplitude haut/bas", `${formater((valeurs[imx] / valeurs[imn] - 1) * 100, 0)}${NBSP}%`],
        ].map(([t, v]) => (
          <div key={t} className="fait !px-3.5 !py-2.5">
            <dt className="text-xs text-doux">{t}</dt>
            <dd className="font-mono text-[0.9375rem] font-semibold">{v}</dd>
          </div>
        ))}
      </dl>
      <p className="mt-3 text-sm text-doux">
        Plus haut : {prixLibelle(valeurs[imx])} ({moisFr(serie[imx][0])}) · plus bas : {prixLibelle(valeurs[imn])} ({moisFr(serie[imn][0])}).
        Clôtures mensuelles ({ticker}), source Yahoo Finance. Dernier point : {libelleDernierCours(cours).toLowerCase()}. Le cours ne dit rien de la solidité de l&apos;entreprise.
      </p>
    </section>
  );
}
