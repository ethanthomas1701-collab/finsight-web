// Génère les résumés IA des fiches : node scripts/generer-resumes.ts [--force]
// Lit la clé dans ANTHROPIC_API_KEY (jamais écrite ni affichée). Écrit src/data/resumes.json.
import { readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import type { Fiche } from "../src/lib/entreprises.ts";
import { CONSIGNE, mettreAJour, type Appeler } from "../src/lib/generer-resumes.ts";
import { MODELE, construireFaits, empreinte, type Resumes } from "../src/lib/resume.ts";

const DONNEES = join(import.meta.dirname, "..", "src", "data");
const force = process.argv.includes("--force");
const cle = process.env.ANTHROPIC_API_KEY;

const fiches = JSON.parse(readFileSync(join(DONNEES, "entreprises.json"), "utf8")) as Fiche[];
const existants = JSON.parse(readFileSync(join(DONNEES, "resumes.json"), "utf8")) as Resumes;

const aGenerer = fiches.filter(
  (f) => force || existants[f.slug]?.empreinte !== empreinte(construireFaits(f)),
);
if (aGenerer.length > 0 && !cle) {
  console.error("ANTHROPIC_API_KEY n'est pas définie : rien n'a été généré ni écrit.");
  process.exit(1);
}

const appeler: Appeler = async (faits, problemes) => {
  let message = faits.join("\n");
  if (problemes.length > 0) {
    message += `\n\nTa réponse précédente a été refusée. Corrige ces problèmes :\n- ${problemes.join("\n- ")}`;
  }
  const reponse = await fetch("https://api.anthropic.com/v1/messages", {
    method: "POST",
    headers: { "x-api-key": cle ?? "", "anthropic-version": "2023-06-01", "content-type": "application/json" },
    body: JSON.stringify({
      model: MODELE,
      max_tokens: 400,
      thinking: { type: "disabled" },
      system: CONSIGNE,
      messages: [{ role: "user", content: message }],
    }),
  });
  if (!reponse.ok) throw new Error(`L'API a répondu ${reponse.status}.`);
  const corps = (await reponse.json()) as { content?: { type: string; text?: string }[] };
  return (corps.content ?? []).filter((b) => b.type === "text").map((b) => b.text ?? "").join("");
};

const { resumes, generes, echecs } = await mettreAJour(fiches, existants, appeler, {
  force,
  maintenant: new Date().toISOString().slice(0, 10),
});
writeFileSync(join(DONNEES, "resumes.json"), JSON.stringify(resumes, null, 2) + "\n");

console.log(`${generes.length} résumé(s) généré(s), ${Object.keys(resumes).length} au total.`);
for (const e of echecs) console.error(`Échec pour ${e.slug} : ${e.problemes.join(" ; ")}`);
if (echecs.length > 0) process.exitCode = 1;
