import Link from "next/link";
import { ENTREPRISES } from "@/lib/entreprises";
import type { Cible } from "@/lib/recherche";
import { LiensNav } from "./LiensNav";
import { Recherche } from "./Recherche";

// Seuls le slug, le nom et le pays partent vers le navigateur : pas les chiffres des entreprises.
const CIBLES: Cible[] = ENTREPRISES.map(({ slug, nom, pays }) => ({ slug, nom, pays }));

export function EnTete() {
  return (
    <header className="z-20 border-b border-trait bg-fond/95 backdrop-blur sm:sticky sm:top-0">
      <div className="mx-auto flex w-full max-w-5xl flex-wrap items-center justify-between gap-x-2 px-4 pb-2 sm:gap-x-4 sm:pb-0">
        <Link href="/" className="inline-flex min-h-11 items-center text-base font-bold sm:text-lg">
          FinSight AI
        </Link>
        <nav aria-label="Navigation principale" className="sm:order-2">
          <LiensNav />
        </nav>
        <div className="order-last w-full sm:order-1 sm:ml-auto sm:w-auto sm:py-1">
          <Recherche cibles={CIBLES} />
        </div>
      </div>
    </header>
  );
}
