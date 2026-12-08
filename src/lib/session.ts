import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";
import { OPTIONS_COOKIE } from "./cookies";
import { avecDelai } from "./delai";

// Renouvelle une session expirée avant l'affichage : une page n'a pas le droit d'écrire des cookies.
// Ceci ne protège rien : la page vérifie toujours l'utilisateur auprès de Supabase.
export async function rafraichirSession(requete: NextRequest, url: string, cle: string): Promise<NextResponse> {
  let reponse = NextResponse.next({ request: requete });
  // Un envoi de formulaire peut écrire ses cookies lui-même (et la déconnexion les efface).
  if (requete.method !== "GET") return reponse;
  const client = createServerClient(url, cle, {
    cookieOptions: OPTIONS_COOKIE,
    cookies: {
      getAll: () => requete.cookies.getAll(),
      setAll: (liste, entetes) => {
        liste.forEach(({ name, value }) => requete.cookies.set(name, value));
        reponse = NextResponse.next({ request: requete });
        liste.forEach(({ name, value, options }) => reponse.cookies.set(name, value, options));
        Object.entries(entetes).forEach(([nom, valeur]) => reponse.headers.set(nom, valeur));
      },
    },
  });
  try {
    await avecDelai(client.auth.getSession(), 4000); // appelle Supabase seulement si la session a expiré
  } catch {
    // Service en panne : la page l'annoncera.
  }
  return reponse;
}
