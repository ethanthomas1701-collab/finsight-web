// POST /api/question { slug, question } : réponse de l'IA fondée sur les seuls chiffres de la fiche.
// Réservé aux comptes connectés, limité par utilisateur. La clé ANTHROPIC_API_KEY est un secret Cloudflare
// (wrangler secret put), jamais un fichier .env : ceux-ci seraient publiés avec le site.
import { getCloudflareContext } from "@opennextjs/cloudflare";
import { ENTREPRISES } from "@/lib/entreprises";
import { CONSIGNE_QUESTION, nettoyerQuestion, repondre, type Appeler } from "@/lib/question";
import { MODELE, construireFaits } from "@/lib/resume";
import { creerClientServeur } from "@/lib/supabase";

const json = (corps: object, status: number) => Response.json(corps, { status });

export async function POST(requete: Request) {
  let entree: { slug?: unknown; question?: unknown };
  try {
    entree = await requete.json();
  } catch {
    return json({ erreur: "Requête illisible." }, 400);
  }
  const fiche = ENTREPRISES.find((f) => f.slug === entree.slug);
  const question = nettoyerQuestion(entree.question);
  if (!fiche || !question) return json({ erreur: "Posez une question de 5 à 300 caractères." }, 400);

  let utilisateur: string | null = null;
  try {
    const { data } = await (await creerClientServeur()).auth.getUser();
    utilisateur = data.user?.id ?? null;
  } catch {
    return json({ erreur: "Service momentanément indisponible." }, 503);
  }
  if (!utilisateur) return json({ erreur: "Connectez-vous pour poser une question." }, 401);

  const env = getCloudflareContext().env;
  const cle = env.ANTHROPIC_API_KEY;
  if (!cle) return json({ erreur: "Les questions ne sont pas encore ouvertes." }, 503);
  try {
    if (env.LIMITE_QUESTION && !(await env.LIMITE_QUESTION.limit({ key: `u:${utilisateur}` })).success) {
      return json({ erreur: "Trop de questions. Réessayez dans une minute." }, 429);
    }
  } catch {
    // Limite indisponible : on laisse passer, la limite de dépenses du compte API reste le garde-fou.
  }

  const appeler: Appeler = async (faits, q, problemes) => {
    let message = `Faits :\n${faits.join("\n")}\n\nQuestion : ${q}`;
    if (problemes.length > 0) message += `\n\nTa réponse précédente a été refusée. Corrige ces problèmes :\n- ${problemes.join("\n- ")}`;
    const rep = await fetch("https://api.anthropic.com/v1/messages", {
      method: "POST",
      headers: { "x-api-key": cle, "anthropic-version": "2023-06-01", "content-type": "application/json" },
      body: JSON.stringify({ model: MODELE, max_tokens: 400, system: CONSIGNE_QUESTION, messages: [{ role: "user", content: message }] }),
    });
    if (!rep.ok) throw new Error(`API ${rep.status}`);
    const corps = (await rep.json()) as { content?: { type: string; text?: string }[] };
    return (corps.content ?? []).filter((b) => b.type === "text").map((b) => b.text ?? "").join("");
  };

  try {
    const resultat = await repondre(construireFaits(fiche), question, appeler);
    if ("echec" in resultat) return json({ erreur: "La réponse n'a pas passé le contrôle. Reformulez la question." }, 422);
    return json({ reponse: resultat.texte, modele: MODELE }, 200);
  } catch {
    return json({ erreur: "Service momentanément indisponible." }, 503);
  }
}
