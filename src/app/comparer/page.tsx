import type { Metadata } from "next";
import { Suspense } from "react";
import { Comparateur } from "@/components/Comparateur";
import { ENTREPRISES } from "@/lib/entreprises";

export const metadata: Metadata = { title: "Comparer · FinSight AI" };

export default function Comparer() {
  return (
    <main className="mx-auto flex w-full max-w-3xl flex-col gap-4 px-4 py-8">
      <h1 className="text-3xl font-bold">Comparer deux entreprises</h1>
      <Suspense fallback={<p className="text-doux" role="status">Chargement du comparateur…</p>}>
        <Comparateur fiches={ENTREPRISES} />
      </Suspense>
    </main>
  );
}
