// Adresse officielle du dépôt d'un rapport annuel (10-K) sur le site de la SEC.
const ACCESSION = /^\d{10}-\d{2}-\d{6}$/;
const CIK = /^\d{1,10}$/;

export function lienRapport(cik: string, accession: string | null): string | null {
  if (accession === null || !ACCESSION.test(accession) || !CIK.test(cik)) return null;
  const sansTirets = accession.replaceAll("-", "");
  return `https://www.sec.gov/Archives/edgar/data/${Number(cik)}/${sansTirets}/${accession}-index.htm`;
}
