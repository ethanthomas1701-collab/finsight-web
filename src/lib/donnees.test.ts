import { expect, test } from "vitest";
import donnees from "../data/entreprises.json";
import resumes from "../data/resumes.json";
import { evaluerRisques } from "./risques";
import { construireFaits, empreinte, verifierResumes, type Resumes } from "./resume";
import type { Fiche } from "./entreprises";

const fiche = (slug: string) => (donnees as Fiche[]).find((f) => f.slug === slug)!;
const fcf = (slug: string) => evaluerRisques(fiche(slug)).find((s) => s.cle === "fcf_negatif")!;

test("free cash flow évaluable pour Hermès et Schneider Electric (capex publié en IFRS standard)", () => {
  for (const slug of ["hermes", "schneider-electric"]) {
    expect(fcf(slug).etat).toBe("non_signale");
    expect(fcf(slug).valeur).toBeGreaterThan(0);
  }
});

test("Hermès 2025 : free cash flow = flux opérationnel − 1 161 M€ de capex, recoupé avec le rapport", () => {
  const e = fiche("hermes").exercices.find((x) => x.annee === 2025)!;
  expect(e.freeCashFlow).toBeCloseTo(4213e6, -6);
});

test("LVMH et L'Oréal : free cash flow toujours non évaluable, jamais zéro", () => {
  for (const slug of ["lvmh", "loreal"]) {
    expect(fcf(slug).etat).toBe("non_evaluable");
    expect(fiche(slug).exercices.every((e) => e.freeCashFlow === null)).toBe(true);
  }
});

test("aucune anomalie « chiffre d'affaires manquant » sur une fiche qui affiche son chiffre d'affaires", () => {
  for (const f of donnees as Fiche[]) {
    for (const a of f.anomalies) {
      if (a.controle === "donnee_manquante" && a.detail.includes("chiffre_affaires")) {
        const e = f.exercices.find((x) => x.annee === a.annee);
        expect(e?.chiffreAffaires ?? null).toBeNull();
      }
    }
  }
});

test("les résumés IA publiés sont valides et à jour avec les données", () => {
  expect(verifierResumes(donnees as Fiche[], resumes as Resumes)).toEqual([]);
});

test("verifierResumes détecte un résumé périmé, invalide ou sans entreprise", () => {
  const hermes = fiche("hermes");
  const faits = construireFaits(hermes);
  const entree = { texte: "Une seule phrase.", modele: "m", genereLe: "2026-12-13", empreinte: empreinte(faits) };
  const problemes = verifierResumes([hermes], {
    hermes: entree,
    inconnue: entree,
  });
  expect(problemes.some((p) => p.startsWith("hermes : longueur"))).toBe(true);
  expect(problemes).toContain("inconnue : entreprise inconnue");

  const perime = verifierResumes([hermes], { hermes: { ...entree, empreinte: "autre" } });
  expect(perime).toContain("hermes : résumé périmé, les chiffres ont changé");
});
