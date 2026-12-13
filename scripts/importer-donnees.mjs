// Copie les données publiques des entreprises du forfait Découverte (CSV du pipeline) vers src/data.
// Lancement : node scripts/importer-donnees.mjs ../finsight-ai/donnees_publiques
import { readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { pathToFileURL } from "node:url";

/** @type {Record<string, { slug: string, nom: string }>} */
const ENTREPRISES = {
  789019: { slug: "microsoft", nom: "Microsoft", pays: "US" },
  320193: { slug: "apple", nom: "Apple", pays: "US" },
  1018724: { slug: "amazon", nom: "Amazon", pays: "US" },
  1652044: { slug: "alphabet", nom: "Alphabet", pays: "US" },
  FR0000121014: { slug: "lvmh", nom: "LVMH", pays: "FR" },
  FR0000052292: { slug: "hermes", nom: "Hermès", pays: "FR" },
  FR0000120321: { slug: "loreal", nom: "L'Oréal", pays: "FR" },
  FR0000121972: { slug: "schneider-electric", nom: "Schneider Electric", pays: "FR" },
};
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
    const croissance = nombre(l.croissance_ca);
    return {
      annee: Number(l.annee),
      dateFin: l.date_fin,
      accession: accession(l.accession),
      chiffreAffaires: nombre(l.chiffre_affaires),
      resultatNet: nombre(l.resultat_net),
      margeNette: marge === null ? null : marge * 100,
      freeCashFlow: nombre(l.free_cash_flow),
      currentRatio: nombre(l.current_ratio),
      capitauxPropres: nombre(l.capitaux_propres),
      // Colonne « dette_sur_capitaux_propres » du pipeline : c'est tout le passif, pas seulement la dette financière.
      passifSurCapitaux: nombre(l.dette_sur_capitaux_propres),
      croissanceCa: croissance === null ? null : croissance * 100,
    };
  });
  const annees = new Set(exercices.map((e) => e.annee));
  // qualite.csv n'a pas de CIK : le rapprochement se fait par le nom exact du pipeline.
  const nomSource = lignes[lignes.length - 1].entreprise;

  return {
    ...entreprise,
    // Banques et assurances : leurs ratios trompent (aucune dans les 8 entreprises gratuites).
    financier: false,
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
  const indicateurs = lire("indicateurs.csv");
  const qualite = lire("qualite.csv");
  const fiches = Object.keys(ENTREPRISES).map((cik) => construireFiche(indicateurs, qualite, cik));
  writeFileSync(new URL("../src/data/entreprises.json", import.meta.url), JSON.stringify(fiches, null, 2) + "\n");
  for (const f of fiches) console.log(`${f.nom} : exercices ${f.exercices.map((e) => e.annee).join(", ")}`);
}
