// `middleware.ts` est déprécié au profit de `proxy.ts`, mais proxy tourne sous Node.js,
// dont la prise en charge par OpenNext sur Cloudflare est expérimentale. À revoir plus tard.
import type { NextRequest } from "next/server";
import { rafraichirSession } from "@/lib/session";

export function middleware(requete: NextRequest) {
  return rafraichirSession(
    requete,
    process.env.NEXT_PUBLIC_SUPABASE_URL ?? "",
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY ?? "",
  );
}

export const config = { matcher: ["/compte/:path*"] };
