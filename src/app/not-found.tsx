import Link from "next/link";

export default function PageIntrouvable() {
  return (
    <main className="mx-auto flex w-full max-w-3xl flex-1 flex-col gap-3 px-4 py-12">
      <h1 className="text-3xl font-bold">Cette page n&apos;existe pas</h1>
      <p className="text-doux">L&apos;adresse est peut-être erronée, ou l&apos;entreprise n&apos;est pas dans les huit en accès libre.</p>
      <p>
        <Link href="/entreprises" className="font-semibold text-c2 underline">
          Voir les entreprises
        </Link>
      </p>
    </main>
  );
}
