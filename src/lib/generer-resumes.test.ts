import { describe, expect, test } from "vitest";
import type { Exercice, Fiche } from "./entreprises";
import { genererResume, mettreAJour } from "./generer-resumes";
import { MODELE, construireFaits, empreinte, valider } from "./resume";

const exercice = (annee: number, o: Partial<Exercice>): Exercice => ({
  annee,
  dateFin: `${annee}-12-31`,
  accession: null,
  chiffreAffaires: null,
  resultatNet: null,
  margeNette: null,
  freeCashFlow: null,
  currentRatio: null,
  capitauxPropres: null,
  passifSurCapitaux: null,
  croissanceCa: null,
  ...o,
});

const fiche = (slug: string): Fiche => ({
  slug,
  nom: "Test SA",
  pays: "FR",
  financier: false,
  cik: "1",
  devise: "EUR",
  anomalies: [],
  exercices: [
    exercice(2024, { chiffreAffaires: 11.9e9, resultatNet: 2.0e9, margeNette: 16.8, croissanceCa: 3.0 }),
    exercice(2025, { chiffreAffaires: 12.5e9, resultatNet: 2.5e9, margeNette: 20, croissanceCa: 5.2 }),
  ],
});

const BON = "En 2025, le chiffre d'affaires atteint 12,5 Md€, en hausse de 5,2 %. La marge nette gagne 3,2 points, à 20,0 %.";
const MAUVAIS = "Le chiffre d'affaires atteint 99,9 Md€. La marge est stable.";
const faits = construireFaits(fiche("a"));

function appelerAvec(reponses: string[]) {
  const appels: string[][] = [];
  const appeler = async (_faits: string[], problemes: string[]) => {
    appels.push(problemes);
    return reponses[Math.min(appels.length - 1, reponses.length - 1)];
  };
  return { appeler, appels };
}

describe("genererResume", () => {
  test("réessaie avec les problèmes de la réponse précédente", async () => {
    const { appeler, appels } = appelerAvec([MAUVAIS, MAUVAIS, BON]);
    expect(await genererResume(faits, appeler)).toEqual({ texte: BON });
    expect(appels).toHaveLength(3);
    expect(appels[0]).toEqual([]);
    expect(appels[1]).toEqual(valider(MAUVAIS, faits));
  });

  test("abandonne après trois réponses invalides", async () => {
    const { appeler, appels } = appelerAvec([MAUVAIS]);
    const resultat = await genererResume(faits, appeler);
    expect("echec" in resultat && resultat.echec.length).toBeGreaterThan(0);
    expect(appels).toHaveLength(3);
  });
});

describe("mettreAJour", () => {
  const options = { force: false, maintenant: "2026-12-13" };
  const aJour = { texte: "Ancien.", modele: MODELE, genereLe: "2026-01-01", empreinte: empreinte(faits) };

  test("ne rappelle pas le modèle quand l'empreinte correspond", async () => {
    const { appeler, appels } = appelerAvec([BON]);
    const r = await mettreAJour([fiche("a")], { a: aJour }, appeler, options);
    expect(appels).toHaveLength(0);
    expect(r.resumes.a).toEqual(aJour);
    expect(r.generes).toEqual([]);
  });

  test("régénère avec force", async () => {
    const { appeler, appels } = appelerAvec([BON]);
    const r = await mettreAJour([fiche("a")], { a: aJour }, appeler, { ...options, force: true });
    expect(appels).toHaveLength(1);
    expect(r.resumes.a).toEqual({ texte: BON, modele: MODELE, genereLe: "2026-12-13", empreinte: empreinte(faits) });
    expect(r.generes).toEqual(["a"]);
  });

  test("retire l'ancien résumé d'une fiche en échec et le signale", async () => {
    const { appeler } = appelerAvec([MAUVAIS]);
    const perime = { ...aJour, empreinte: "autre" };
    const r = await mettreAJour([fiche("a")], { a: perime }, appeler, options);
    expect(r.resumes.a).toBeUndefined();
    expect(r.echecs).toHaveLength(1);
    expect(r.echecs[0].slug).toBe("a");
    expect(r.echecs[0].problemes.length).toBeGreaterThan(0);
  });

  test("supprime les entrées d'entreprises qui n'existent plus", async () => {
    const { appeler } = appelerAvec([BON]);
    const r = await mettreAJour([fiche("a")], { a: aJour, disparue: aJour }, appeler, options);
    expect(Object.keys(r.resumes)).toEqual(["a"]);
  });
});
