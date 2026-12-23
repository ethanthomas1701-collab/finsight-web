// Freine les essais de mots de passe en boucle et les questions à l'IA, ouvertes sans compte.
// Limite approximative et propre à chaque centre Cloudflare ; réglée dans wrangler.jsonc.
type Limiteur = { limit(options: { key: string }): Promise<{ success: boolean }> };

declare global {
  interface CloudflareEnv {
    LIMITE_CONNEXION?: Limiteur;
    LIMITE_QUESTION?: Limiteur; // par adresse IP
    LIMITE_QUESTION_GLOBALE?: Limiteur; // tous visiteurs confondus
    ANTHROPIC_API_KEY?: string; // secret Cloudflare, jamais dans un fichier .env
  }
}

export async function autoriserTentative(limiteur: Limiteur | undefined, ip: string | null, email: string): Promise<boolean> {
  if (!limiteur) return true;
  const cles = [`email:${email.trim().toLowerCase()}`, ...(ip ? [`ip:${ip}`] : [])];
  try {
    const reponses = await Promise.all(cles.map((key) => limiteur.limit({ key })));
    return reponses.every(({ success }) => success);
  } catch {
    return true; // Supabase garde ses propres limites.
  }
}

// Questions à l'IA : par réseau d'abord, pour qu'un réseau bloqué ne consomme pas la limite globale.
// En panne, on refuse : chaque question est payante et l'accès est public.
export async function autoriserQuestion(parIp: Limiteur | undefined, globale: Limiteur | undefined, ip: string | null): Promise<boolean> {
  try {
    if (parIp && !(await parIp.limit({ key: `ip:${ip ?? "inconnue"}` })).success) return false;
    return !globale || (await globale.limit({ key: "questions" })).success;
  } catch {
    return false;
  }
}
