// Copie les données publiques d'une entreprise (CSV du pipeline) vers src/data.
// Lancement : node scripts/importer-donnees.mjs ../finsight-ai/donnees_publiques
import { readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { pathToFileURL } from "node:url";

/** @type {Record<string, { slug: string, nom: string }>} */
const ENTREPRISES = { 789019: { slug: "microsoft", nom: "Microsoft" } };
const NB_EXERCICES = 5; // forfait Découverte

/** @param {string} texte @returns {Record<string, string>[]} */
export function lireCsv(texte) {
  const lignes = texte.replace(/^﻿/, "").split(/\r?\n/).filter(Boolean).map(decouper);
  const [entetes, ...corps] = lignes;
  return corps.map((champs) => Object.fromEntries(entetes.map((nom, i) => [nom, champs[i] ?? ""])));
}

// Un champ entre guillemets peut contenir des virgules ; "" y désigne un guillemet.
function decouper(ligne) {
  const champs = [""];
  let guillemets = false;
  for (let i = 0; i < ligne.length; i++) {
    const c = ligne[i];
    if (c === '"' && guillemets && ligne[i + 1] === '"') champs[champs.length - 1] += ligne[++i];
    else if (c === '"') guillemets = !guillemets;
    else if (c === "," && !guillemets) champs.push("");
    else champs[champs.length - 1] += c;
  }
  return champs;
}

// Numéro de dépôt SEC d'un rapport : tout ce qui n'a pas le format attendu est écarté.
const accession = (champ) => (/^\d{10}-\d{2}-\d{6}$/.test(champ ?? "") ? champ : null);
const nombre = (champ) => (champ === "" || champ === undefined ? null : Number(champ));

/**
 * @param {Record<string, string>[]} indicateurs
 * @param {Record<string, string>[]} anomalies
 * @param {string} cik
 */
export function construireFiche(indicateurs, anomalies, cik) {
  const lignes = indicateurs
    .filter((l) => l.cik === cik)
    .sort((a, b) => Number(a.annee) - Number(b.annee))
    .slice(-NB_EXERCICES);
  const entreprise = ENTREPRISES[cik];
  if (!entreprise || lignes.length === 0) throw new Error(`Aucune donnée pour le CIK ${cik}`);

  const exercices = lignes.map((l) => {
    const marge = nombre(l.marge_nette);
    return {
      annee: Number(l.annee),
      dateFin: l.date_fin,
      accession: accession(l.accession),
      chiffreAffaires: nombre(l.chiffre_affaires),
      resultatNet: nombre(l.resultat_net),
      margeNette: marge === null ? null : marge * 100,
      freeCashFlow: nombre(l.free_cash_flow),
      currentRatio: nombre(l.current_ratio),
    };
  });
  const annees = new Set(exercices.map((e) => e.annee));
  // qualite.csv n'a pas de CIK : le rapprochement se fait par le nom exact du pipeline.
  const nomSource = lignes[lignes.length - 1].entreprise;

  return {
    ...entreprise,
    cik,
    devise: lignes[lignes.length - 1].devise,
    exercices,
    anomalies: anomalies
      .filter((a) => a.entreprise === nomSource && annees.has(Number(a.annee)))
      .map((a) => ({ annee: Number(a.annee), controle: a.controle, detail: a.detail })),
  };
}

if (import.meta.url === pathToFileURL(process.argv[1] ?? "").href) {
  const dossier = process.argv[2];
  if (!dossier) throw new Error("Indiquer le dossier donnees_publiques");
  const lire = (fichier) => lireCsv(readFileSync(join(dossier, fichier), "utf8"));
  const fiche = construireFiche(lire("indicateurs.csv"), lire("qualite.csv"), "789019");
  writeFileSync(new URL("../src/data/microsoft.json", import.meta.url), JSON.stringify(fiche, null, 2) + "\n");
  console.log(`${fiche.nom} : exercices ${fiche.exercices.map((e) => e.annee).join(", ")}`);
}
