"use client";
// Deux courbes en base 100 : la première pleine (menthe), la seconde en tirets (gris). Un seul axe.
import { useEffect, useRef, useState } from "react";
import type { PointCompare } from "@/lib/comparer";
import { formater } from "@/lib/format";

export const COULEUR_A = "var(--c2)";
export const COULEUR_B = "#7c8b86";
const HAUTEUR = 220;
const MARGE = { haut: 10, bas: 24, droite: 40 };

export function CourbeComparee({
  titre,
  aide,
  points,
  noms,
  libelle,
}: {
  titre: string;
  aide: string;
  points: PointCompare[];
  noms: [string, string];
  libelle: (periode: string) => string;
}) {
  const boite = useRef<HTMLDivElement>(null);
  const [largeur, setLargeur] = useState(0);
  const [actif, setActif] = useState<number | null>(null);
  const n = points.length;
  const vide = n < 2;

  useEffect(() => {
    const el = boite.current;
    if (!el) return;
    const obs = new ResizeObserver(() => setLargeur(el.clientWidth));
    obs.observe(el);
    return () => obs.disconnect();
  }, [vide]);

  if (vide) {
    return (
      <section className="verre min-w-0 p-5">
        <h3 className="font-bold">{titre}</h3>
        <p className="mt-2 text-sm text-doux">Pas assez de périodes communes pour tracer la comparaison.</p>
      </section>
    );
  }

  const valeurs = points.flatMap((p) => [p.a, p.b, 100]);
  const min = Math.min(...valeurs);
  const max = Math.max(...valeurs);
  const zone = Math.max(1, largeur - MARGE.droite);
  const X = (i: number) => (zone * i) / (n - 1);
  const Y = (v: number) => MARGE.haut + (HAUTEUR - MARGE.haut - MARGE.bas) * (1 - (v - min) / (max - min || 1));
  const trace = (cle: "a" | "b") => points.map((p, i) => `${i ? "L" : "M"}${X(i).toFixed(1)} ${Y(p[cle]).toFixed(1)}`).join(" ");
  const i = actif === null ? n - 1 : Math.min(actif, n - 1);
  const lu = points[i];
  const borner = (v: number) => Math.max(0, Math.min(n - 1, v));

  return (
    <section className="verre min-w-0 p-5">
      <h3 className="font-bold">{titre}</h3>
      <p className="mt-1 text-sm text-doux">{aide}</p>
      <p className="mt-3 flex flex-wrap items-center gap-x-5 gap-y-1 text-sm">
        <span className="font-semibold">{libelle(lu.periode)}</span>
        {(["a", "b"] as const).map((cle, k) => (
          <span key={cle} className="inline-flex items-center gap-2">
            <svg width="18" height="6" aria-hidden="true">
              <line x1="0" x2="18" y1="3" y2="3" stroke={cle === "a" ? COULEUR_A : COULEUR_B} strokeWidth="3" strokeDasharray={cle === "b" ? "5 3" : undefined} />
            </svg>
            {noms[k]} <span className="font-mono tabular-nums">{formater(lu[cle], 0)}</span>
          </span>
        ))}
      </p>
      <div
        ref={boite}
        role="img"
        tabIndex={0}
        aria-label={`${titre}, de ${libelle(points[0].periode)} à ${libelle(points[n - 1].periode)} : ${noms[0]} ${formater(points[n - 1].a, 0)}, ${noms[1]} ${formater(points[n - 1].b, 0)}. Flèches pour lire chaque période.`}
        className="mt-2 touch-pan-y"
        style={{ height: HAUTEUR }}
        onPointerMove={(e) => setActif(borner(Math.round(((e.clientX - e.currentTarget.getBoundingClientRect().left) / zone) * (n - 1))))}
        onPointerLeave={() => setActif(null)}
        onKeyDown={(e) => {
          if (e.key === "ArrowLeft" || e.key === "ArrowRight") {
            e.preventDefault();
            setActif(borner(i + (e.key === "ArrowLeft" ? -1 : 1)));
          } else if (e.key === "Escape") setActif(null);
        }}
      >
        {largeur > 0 && (
          <svg width={largeur} height={HAUTEUR} aria-hidden="true" className="block overflow-visible">
            <line x1={0} x2={zone} y1={Y(100)} y2={Y(100)} stroke="rgba(255,255,255,0.18)" />
            {[...new Set([min, 100, max])].map((v) => (
              <text key={v} x={zone + 8} y={Y(v) + 4} className="fill-doux font-mono text-[11px]">{formater(v, 0)}</text>
            ))}
            <text x={0} y={HAUTEUR - 6} className="fill-doux font-mono text-[11px]">{libelle(points[0].periode)}</text>
            <text x={zone} y={HAUTEUR - 6} textAnchor="end" className="fill-doux font-mono text-[11px]">{libelle(points[n - 1].periode)}</text>
            <path d={trace("b")} fill="none" stroke={COULEUR_B} strokeWidth="2" strokeDasharray="6 4" strokeLinejoin="round" />
            <path d={trace("a")} fill="none" stroke={COULEUR_A} strokeWidth="2" strokeLinejoin="round" />
            {actif !== null && <line x1={X(i)} x2={X(i)} y1={MARGE.haut} y2={HAUTEUR - MARGE.bas} stroke="rgba(255,255,255,0.35)" strokeDasharray="3 4" />}
            <circle cx={X(i)} cy={Y(lu.b)} r={4} fill={COULEUR_B} stroke="var(--fond)" strokeWidth="2" />
            <circle cx={X(i)} cy={Y(lu.a)} r={4} fill={COULEUR_A} stroke="var(--fond)" strokeWidth="2" />
          </svg>
        )}
      </div>
    </section>
  );
}
