// Génération des résumés : le modèle est appelé par une fonction injectée (testable sans réseau ni clé).
// Un résumé n'est publié que s'il passe la validation ; sinon la fiche n'a pas de résumé.

import type { Fiche } from "./entreprises.ts";
import { MODELE, construireFaits, empreinte, valider, type Resumes } from "./resume.ts";

export const CONSIGNE = [
  "Tu rédiges le résumé d'une fiche d'analyse financière d'une entreprise cotée, pour un lecteur non spécialiste.",
  "Écris 3 à 4 phrases en français, en 90 mots au plus.",
  "Appuie-toi uniquement sur les faits fournis. N'écris aucun nombre qui ne figure pas mot pour mot dans les faits : ne calcule rien, ne fais aucun arrondi.",
  "Décris l'évolution du chiffre d'affaires, du résultat net et de la marge, puis ce que les autres chiffres disponibles montrent.",
  "Ne parle ni de risque, ni de valorisation, ni de perspectives. Ne donne aucun conseil : n'emploie jamais les mots acheter, vendre, investir, recommander.",
  "Ne dis rien des données manquantes. Réponds par le résumé seul, sans titre ni introduction.",
].join(" ");

/** Appelle le modèle avec les faits et, au besoin, les problèmes de sa réponse précédente. */
export type Appeler = (faits: string[], problemes: string[]) => Promise<string>;

export async function genererResume(
  faits: string[],
  appeler: Appeler,
  essais = 3,
): Promise<{ texte: string } | { echec: string[] }> {
  let problemes: string[] = [];
  for (let i = 0; i < essais; i++) {
    const texte = (await appeler(faits, problemes)).trim();
    problemes = valider(texte, faits);
    if (problemes.length === 0) return { texte };
  }
  return { echec: problemes };
}

export async function mettreAJour(
  fiches: Fiche[],
  existants: Resumes,
  appeler: Appeler,
  options: { force: boolean; maintenant: string },
): Promise<{ resumes: Resumes; generes: string[]; echecs: { slug: string; problemes: string[] }[] }> {
  const resumes: Resumes = {};
  const generes: string[] = [];
  const echecs: { slug: string; problemes: string[] }[] = [];

  for (const fiche of fiches) {
    const faits = construireFaits(fiche);
    const sceau = empreinte(faits);
    const ancien = existants[fiche.slug];
    if (!options.force && ancien && ancien.empreinte === sceau) {
      resumes[fiche.slug] = ancien;
      continue;
    }
    const resultat = await genererResume(faits, appeler);
    if ("texte" in resultat) {
      resumes[fiche.slug] = { texte: resultat.texte, modele: MODELE, genereLe: options.maintenant, empreinte: sceau };
      generes.push(fiche.slug);
    } else {
      echecs.push({ slug: fiche.slug, problemes: resultat.echec });
    }
  }
  return { resumes, generes, echecs };
}
