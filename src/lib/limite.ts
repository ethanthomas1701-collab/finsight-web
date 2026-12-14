// Freine les essais de mots de passe en boucle depuis le formulaire du site.
// Limite approximative et propre à chaque centre Cloudflare ; réglée dans wrangler.jsonc.
type Limiteur = { limit(options: { key: string }): Promise<{ success: boolean }> };

declare global {
  interface CloudflareEnv {
    LIMITE_CONNEXION?: Limiteur;
    LIMITE_QUESTION?: Limiteur;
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
