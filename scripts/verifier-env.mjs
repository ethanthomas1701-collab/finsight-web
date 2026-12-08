// OpenNext copie les variables des fichiers .env* dans next-env.mjs, qui est publié.
// Seules les variables NEXT_PUBLIC_ ont le droit d'y figurer.
import { readFileSync } from "node:fs";
import { pathToFileURL } from "node:url";

export function variablesInterdites(texte) {
  const blocs = [...texte.matchAll(/^export const \w+ = (\{.*\});\r?$/gm)];
  if (blocs.length === 0) throw new Error("Format de next-env.mjs inattendu.");
  const noms = blocs.flatMap((bloc) => Object.keys(JSON.parse(bloc[1])));
  return [...new Set(noms.filter((nom) => !nom.startsWith("NEXT_PUBLIC_")))];
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const interdites = variablesInterdites(readFileSync(".open-next/cloudflare/next-env.mjs", "utf8"));
  if (interdites.length > 0) {
    console.error(`Publication arrêtée : ces variables partiraient dans le site : ${interdites.join(", ")}`);
    process.exit(1);
  }
  console.log("Variables publiées : NEXT_PUBLIC_ uniquement.");
}
