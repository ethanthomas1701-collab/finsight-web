// Résumés rédigés par IA : les faits envoyés au modèle et le contrôle de ce qu'il répond.
// Règle d'or : aucun nombre du résumé ne peut être absent des faits. Voir la page Méthodologie.
// Ce fichier est aussi exécuté par Node (scripts/generer-resumes.ts) : imports relatifs avec l'extension .ts.

import { createHash } from "node:crypto";
import type { Fiche } from "./entreprises.ts";
import { formater, formaterMontant, variationMontant, variationPoints } from "./format.ts";
import type { Resumes } from "./resume-lecture.ts";

export { MODELE, resumeDe, type ResumeEntree, type Resumes } from "./resume-lecture.ts";

const NOM_DEVISE = { USD: "dollars", EUR: "euros" } as const;
const MAX_MOTS = 90;
const MIN_PHRASES = 2;
const MAX_PHRASES = 5;
export const MOTS_INTERDITS = ["acheter", "vendre", "recommand", "conseil", "investir", "opportunité", "sous-évalu", "sur-évalu"];
const MOTS_ANGLAIS = /\b(the|and|of|revenue|net income|profit)\b/i;
const NOMBRE = /\d{1,3}(?:[   ]\d{3})+(?:,\d+)?|\d+(?:,\d+)?/g;

function pourcentageSigne(v: number): string {
  return `${v > 0 ? "+" : ""}${formater(v)} %`;
}

export function construireFaits(fiche: Fiche): string[] {
  const exercices = [...fiche.exercices].sort((a, b) => a.annee - b.annee).slice(-3);
  const faits = [`Entreprise : ${fiche.nom}. Montants en ${NOM_DEVISE[fiche.devise]}.`];

  for (const e of exercices) {
    const parties = [
      e.chiffreAffaires !== null && `chiffre d'affaires ${formaterMontant(e.chiffreAffaires, fiche.devise)}`,
      e.resultatNet !== null && `résultat net ${formaterMontant(e.resultatNet, fiche.devise)}`,
      e.margeNette !== null && `marge nette ${formater(e.margeNette)} %`,
      e.freeCashFlow !== null && `free cash flow ${formaterMontant(e.freeCashFlow, fiche.devise)}`,
      e.currentRatio !== null && `current ratio ${formater(e.currentRatio, 2)}`,
    ].filter((p): p is string => typeof p === "string");
    if (parties.length > 0) faits.push(`${e.annee} : ${parties.join(" ; ")}`);
  }

  const dernier = exercices[exercices.length - 1];
  const precedent = exercices.find((e) => dernier && e.annee === dernier.annee - 1);
  if (dernier && precedent) {
    const variations = [
      dernier.croissanceCa !== null && `chiffre d'affaires ${pourcentageSigne(dernier.croissanceCa)}`,
      variationMontant(dernier.resultatNet, precedent.resultatNet, fiche.devise) !== "—" &&
        `résultat net ${variationMontant(dernier.resultatNet, precedent.resultatNet, fiche.devise)}`,
      variationPoints(dernier.margeNette, precedent.margeNette) !== "—" &&
        `marge nette ${variationPoints(dernier.margeNette, precedent.margeNette)}`,
    ].filter((v): v is string => typeof v === "string");
    if (variations.length > 0) faits.push(`Variations ${dernier.annee} par rapport à ${precedent.annee} : ${variations.join(" ; ")}`);
  }
  return faits;
}

export function nombres(texte: string): string[] {
  return (texte.match(NOMBRE) ?? []).map((n) => n.replace(/[   ]/g, ""));
}

export function valider(texte: string, faits: string[]): string[] {
  const problemes: string[] = [];

  const permis = new Set(nombres(faits.join("\n")));
  for (const n of new Set(nombres(texte))) {
    if (!permis.has(n)) problemes.push(`nombre absent des faits : ${n}`);
  }

  const minuscule = texte.toLowerCase();
  for (const mot of MOTS_INTERDITS) {
    if (minuscule.includes(mot)) problemes.push(`mot interdit : ${mot}`);
  }

  const mots = texte.trim().split(/\s+/).filter(Boolean).length;
  const phrases = texte.split(/[.!?]+(?:\s|$)/).filter((p) => p.trim() !== "").length;
  if (mots > MAX_MOTS) problemes.push(`longueur : ${mots} mots, au plus ${MAX_MOTS}`);
  if (phrases < MIN_PHRASES || phrases > MAX_PHRASES) {
    problemes.push(`longueur : ${phrases} phrase(s), entre ${MIN_PHRASES} et ${MAX_PHRASES} attendues`);
  }

  if (/\bfaits (fournis|disponibles)|\bles faits\b/i.test(texte)) {
    problemes.push("formule interne : ne parle pas des faits fournis ni de ce qui manque");
  }
  if (MOTS_ANGLAIS.test(texte)) problemes.push("langue : le résumé doit être entièrement en français");
  return problemes;
}

export function empreinte(faits: string[]): string {
  return createHash("sha256").update(faits.join("\n")).digest("hex");
}

/** Problèmes des résumés publiés : entreprise inconnue, chiffres modifiés depuis, texte qui ne passe plus la validation. */
export function verifierResumes(fiches: Fiche[], resumes: Resumes): string[] {
  const problemes: string[] = [];
  for (const [slug, entree] of Object.entries(resumes)) {
    const fiche = fiches.find((f) => f.slug === slug);
    if (!fiche) {
      problemes.push(`${slug} : entreprise inconnue`);
      continue;
    }
    const faits = construireFaits(fiche);
    if (entree.empreinte !== empreinte(faits)) problemes.push(`${slug} : résumé périmé, les chiffres ont changé`);
    for (const p of valider(entree.texte, faits)) problemes.push(`${slug} : ${p}`);
  }
  return problemes;
}
