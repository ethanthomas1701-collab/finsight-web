import Link from "next/link";
import { ENTREPRISES } from "@/lib/entreprises";

// Bandeau pleine largeur en haut de chaque page : accès au compte. Statique : il ne lit pas la session,
// pour que les fiches restent des pages construites à l'avance.
export function Bandeau() {
  return (
    <div className="text-[0.8125rem] text-bande-txt">
      <div className="mx-auto flex min-h-10 w-full max-w-[1760px] items-center justify-end gap-4 px-[var(--gut)] sm:justify-between">
        <p className="hidden opacity-85 sm:block">
          Données publiques SEC et AMF · {ENTREPRISES.length} entreprises
        </p>
        <div className="flex items-center gap-1.5">
          <Link href="/connexion" className="inline-flex min-h-9 items-center rounded-full px-4 py-1.5 font-semibold text-encre hover:bg-white/10">
            Connexion
          </Link>
          <Link href="/inscription" className="btn btn-plein min-h-9 px-4 py-1.5 text-[0.8125rem]">
            Créer un compte
          </Link>
        </div>
      </div>
    </div>
  );
}
