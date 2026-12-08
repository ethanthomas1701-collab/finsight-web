import { createServerClient } from "@supabase/ssr";
import type { SupabaseClient } from "@supabase/supabase-js";
import { cookies } from "next/headers";
import { OPTIONS_COOKIE } from "./cookies";

export async function creerClientServeur(): Promise<SupabaseClient> {
  const jar = await cookies();
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const cle = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;
  if (!url || !cle) throw new Error("Configuration Supabase absente (.env.local).");

  return createServerClient(url, cle, {
    cookieOptions: OPTIONS_COOKIE,
    cookies: {
      getAll: () => jar.getAll(),
      setAll: (liste) => {
        try {
          liste.forEach(({ name, value, options }) => jar.set(name, value, options));
        } catch {
          // Pendant l'affichage d'une page, Next.js interdit d'écrire des cookies.
        }
      },
    },
  });
}
