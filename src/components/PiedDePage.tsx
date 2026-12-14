import Link from "next/link";
import { Mention } from "./Mention";

export function PiedDePage() {
  return (
    <footer className="mt-8 border-t border-trait">
      <div className="mx-auto flex w-full max-w-[1760px] flex-col gap-2 px-[var(--gut)] py-6">
        <p className="text-sm text-doux">
          Données : rapports annuels déposés à la SEC (États-Unis) et à l&apos;AMF (France).{" "}
          <Link href="/methodologie" className="underline">
            Méthodologie
          </Link>
        </p>
        <Mention />
      </div>
    </footer>
  );
}
