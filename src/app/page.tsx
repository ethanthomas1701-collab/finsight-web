import Link from "next/link";
import { Mention } from "@/components/Mention";

export default function Accueil() {
  return (
    <main className="mx-auto flex max-w-2xl flex-col gap-4 px-4 py-16">
      <h1 className="text-4xl font-bold">FinSight AI</h1>
      <p>Les indicateurs financiers d&apos;entreprises cotées, expliqués en français et reliés à leurs rapports officiels.</p>
      <p>
        <Link href="/entreprises/microsoft" className="font-semibold text-c2 underline">
          Voir la fiche de Microsoft
        </Link>
      </p>
      <Mention />
    </main>
  );
}
