import Link from "next/link";
import { ENTREPRISES } from "@/lib/entreprises";

// Bandeau pleine largeur en haut de chaque page : accès au compte. Statique : il ne lit pas la session,
// pour que les fiches restent des pages construites à l'avance.
export function Bandeau() {
  return (
    <div className="bg-bande text-[0.8125rem] text-bande-txt">
      <div className="mx-auto flex min-h-10 w-full max-w-[1760px] items-center justify-end gap-4 px-[var(--gut)] sm:justify-between">
        <p className="hidden opacity-85 sm:block">
          Données publiques SEC et AMF · {ENTREPRISES.length} entreprises
        </p>
        <div className="flex items-center gap-1.5">
          <Link href="/connexion" className="inline-flex min-h-8 items-center rounded-xs px-3 font-semibold hover:underline hover:underline-offset-4">
            Connexion
          </Link>
          <Link href="/inscription" className="inline-flex min-h-8 items-center rounded-xs bg-c2 px-3 font-semibold text-white hover:brightness-110 dark:text-[#04120e]">
            Créer un compte
          </Link>
        </div>
      </div>
    </div>
  );
}
