// Récupère 5 ans de cours de clôture mensuels (Yahoo Finance, API publique non officielle) vers src/data/cours.json.
// Lancement : node scripts/importer-cours.mjs
import { readFileSync, writeFileSync } from "node:fs";

export const TICKERS = {
  apple: "AAPL", microsoft: "MSFT", amazon: "AMZN", alphabet: "GOOGL", nvidia: "NVDA", meta: "META",
  lvmh: "MC.PA", hermes: "RMS.PA", loreal: "OR.PA", "schneider-electric": "SU.PA", totalenergies: "TTE.PA",
  "air-liquide": "AI.PA", safran: "SAF.PA", "bnp-paribas": "BNP.PA", sanofi: "SAN.PA", axa: "CS.PA",
  vinci: "DG.PA", essilorluxottica: "EL.PA", "societe-generale": "GLE.PA", engie: "ENGI.PA", danone: "BN.PA",
  legrand: "LR.PA", "saint-gobain": "SGO.PA", orange: "ORA.PA", michelin: "ML.PA", publicis: "PUB.PA",
  thales: "HO.PA", veolia: "VIE.PA", kering: "KER.PA", capgemini: "CAP.PA", "credit-agricole": "ACA.PA",
  "dassault-systemes": "DSY.PA", "pernod-ricard": "RI.PA", carrefour: "CA.PA",
  "unibail-rodamco-westfield": "URW.PA", "bureau-veritas": "BVI.PA", bouygues: "EN.PA", accor: "AC.PA",
  eiffage: "FGR.PA", renault: "RNO.PA",
};

const jour = (t) => new Date(t * 1000).toISOString().slice(0, 10);

/** Extrait [[AAAA-MM, clôture], ...] de la réponse Yahoo ; les mois sans cours sont ignorés. */
export function lireCours(reponse) {
  const r = reponse?.chart?.result?.[0];
  const dates = r?.timestamp;
  const clotures = r?.indicators?.quote?.[0]?.close;
  if (!r || !dates || !clotures) throw new Error("Réponse sans cours");
  const points = [];
  dates.forEach((t, i) => {
    const c = clotures[i];
    if (typeof c !== "number" || !Number.isFinite(c)) return;
    const mois = jour(t).slice(0, 7);
    // Yahoo ajoute parfois le cours du moment après la barre du mois en cours : on garde le plus récent.
    if (points.at(-1)?.[0] === mois) points.pop();
    points.push([mois, Math.round(c * 100) / 100]);
  });
  const t = r.meta.regularMarketTime;
  return { devise: r.meta.currency, points, releve: t ? jour(t) : undefined };
}

async function lireYahoo(ticker) {
  const url = `https://query1.finance.yahoo.com/v8/finance/chart/${encodeURIComponent(ticker)}?range=5y&interval=1mo`;
  const rep = await fetch(url, { headers: { "User-Agent": "Mozilla/5.0" } });
  if (!rep.ok) throw new Error(`HTTP ${rep.status}`);
  await new Promise((r) => setTimeout(r, 400));
  return lireCours(await rep.json());
}

/**
 * Importe chaque entreprise ; celle qui échoue garde ses anciens cours.
 * @param {Record<string, string>} tickers
 * @param {Record<string, any>} ancien
 * @param {(ticker: string) => Promise<any>} [lire]
 */
export async function importer(tickers, ancien, lire = lireYahoo) {
  const sortie = {};
  const echecs = [];
  for (const [slug, ticker] of Object.entries(tickers)) {
    try {
      sortie[slug] = { ticker, ...(await lire(ticker)) };
      if (sortie[slug].points.length === 0) throw new Error("aucun cours");
    } catch (e) {
      echecs.push(`${slug} : ${e.message}`);
      if (ancien[slug]) sortie[slug] = ancien[slug];
      else delete sortie[slug];
    }
  }
  return { sortie, echecs };
}

if (process.argv[1]?.endsWith("importer-cours.mjs")) {
  const fichier = new URL("../src/data/cours.json", import.meta.url);
  const total = Object.keys(TICKERS).length;
  const { sortie, echecs } = await importer(TICKERS, JSON.parse(readFileSync(fichier, "utf8")));
  for (const e of echecs) console.log(`::warning::Cours non mis à jour, ${e}`);
  console.log(`${total - echecs.length}/${total} entreprises à jour.`);
  writeFileSync(fichier, JSON.stringify(sortie) + "\n");
  // Panne générale : sortie en erreur, pour que GitHub prévienne.
  if (echecs.length > total / 2) process.exit(1);
}
