import Link from "next/link";
import { ENTREPRISES } from "@/lib/entreprises";
import { Bandeau } from "./Bandeau";
import type { Cible } from "@/lib/recherche";
import { LiensNav } from "./LiensNav";
import { Recherche } from "./Recherche";

// Seuls le slug, le nom et le pays partent vers le navigateur : pas les chiffres des entreprises.
const CIBLES: Cible[] = ENTREPRISES.map(({ slug, nom, pays }) => ({ slug, nom, pays }));

export function EnTete() {
  return (
    <>
    <Bandeau />
    <header className="z-20 mt-3 px-[var(--gut)] sm:sticky sm:top-3">
      <div className="verre mx-auto flex w-full max-w-[1760px] flex-wrap items-center justify-between gap-x-2 rounded-[1.75rem] px-4 pb-3 sm:min-h-[3.75rem] sm:gap-x-4 sm:rounded-full sm:py-0 sm:pl-6 sm:pr-2.5 sm:pb-0">
        <Link href="/" className="inline-flex min-h-11 items-center text-base font-bold tracking-tight sm:text-lg">
          FinSight <span className="ml-1 text-c2">AI</span>
        </Link>
        <nav aria-label="Navigation principale" className="sm:order-2 sm:ml-auto">
          <LiensNav />
        </nav>
        <div className="order-last w-full sm:order-1 sm:max-w-xl sm:flex-1 sm:py-1">
          <Recherche cibles={CIBLES} />
        </div>
      </div>
    </header>
    </>
  );
}
