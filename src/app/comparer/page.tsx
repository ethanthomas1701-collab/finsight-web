import type { Metadata } from "next";
import Link from "next/link";
import { Comparateur } from "@/components/Comparateur";
import { Mention } from "@/components/Mention";
import { ENTREPRISES } from "@/lib/entreprises";

export const metadata: Metadata = { title: "Comparer · FinSight AI" };

export default function Comparer() {
  return (
    <main className="mx-auto flex w-full max-w-3xl flex-col gap-4 px-4 py-6">
      <nav className="text-sm">
        <Link href="/" className="font-bold">FinSight AI</Link>
      </nav>
      <h1 className="text-3xl font-bold">Comparer deux entreprises</h1>
      <Comparateur fiches={ENTREPRISES} />
      <footer className="border-t border-trait pt-4">
        <Mention />
      </footer>
    </main>
  );
}
