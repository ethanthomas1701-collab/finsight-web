// Récupère 5 ans de cours de clôture mensuels (Yahoo Finance, API publique non officielle) vers src/data/cours.json.
// Lancement : node scripts/importer-cours.mjs
import { writeFileSync } from "node:fs";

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

if (import.meta.url === new URL(process.argv[1] ?? "", "file:///").href || process.argv[1]?.endsWith("importer-cours.mjs")) {
  const sortie = {};
  for (const [slug, ticker] of Object.entries(TICKERS)) {
    const url = `https://query1.finance.yahoo.com/v8/finance/chart/${encodeURIComponent(ticker)}?range=5y&interval=1mo`;
    try {
      const rep = await fetch(url, { headers: { "User-Agent": "Mozilla/5.0" } });
      if (!rep.ok) throw new Error(`HTTP ${rep.status}`);
      sortie[slug] = { ticker, ...lireCours(await rep.json()) };
      console.log(`${slug} : ${sortie[slug].points.length} points (${sortie[slug].devise})`);
    } catch (e) {
      console.error(`${slug} : échec (${e.message})`);
    }
    await new Promise((r) => setTimeout(r, 400));
  }
  writeFileSync(new URL("../src/data/cours.json", import.meta.url), JSON.stringify(sortie) + "\n");
}
