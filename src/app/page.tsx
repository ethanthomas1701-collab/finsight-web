import { Mention } from "@/components/Mention";

export default function Accueil() {
  return (
    <main className="mx-auto flex max-w-2xl flex-col gap-4 px-4 py-16">
      <h1 className="text-4xl font-bold">FinSight AI</h1>
      <p>Les indicateurs financiers d&apos;entreprises cotées, expliqués en français et reliés à leurs rapports officiels.</p>
      <Mention />
    </main>
  );
}
