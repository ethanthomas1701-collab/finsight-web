// Sommaire d'une fiche : des ancres vers les sections.
// Barre collante qui défile à l'horizontale ; en colonne fixe à gauche sur les très grands écrans.

export function SommaireFiche({ resume, cours }: { resume: boolean; cours: boolean }) {
  const sections = [
    resume && { id: "resume", libelle: "Résumé" },
    { id: "comptes", libelle: "Comptes" },
    { id: "evolution", libelle: "Évolution" },
    cours && { id: "cours", libelle: "Cours en bourse" },
    { id: "signaux", libelle: "Signaux de risque" },
    { id: "question", libelle: "Poser une question" },
    { id: "qualite", libelle: "Qualité des données" },
    { id: "sources", libelle: "Sources" },
  ].filter((s): s is { id: string; libelle: string } => s !== false);

  return (
    <nav
      aria-label="Sections de la fiche"
      className="sticky top-0 z-10 col-span-full -mx-[var(--gut)] overflow-x-auto border-b border-trait bg-fond/95 px-[var(--gut)] backdrop-blur [scrollbar-width:none] sm:top-14 [&::-webkit-scrollbar]:hidden 2xl:top-[4.75rem] 2xl:col-span-1 2xl:mx-0 2xl:self-start 2xl:overflow-visible 2xl:border-b-0 2xl:bg-transparent 2xl:px-0 2xl:backdrop-blur-none"
    >
      <ul className="flex gap-1 whitespace-nowrap text-sm font-semibold 2xl:flex-col 2xl:gap-0.5">
        {sections.map((s) => (
          <li key={s.id}>
            <a href={`#${s.id}`} className="inline-flex min-h-11 items-center rounded-xs px-3 text-doux hover:text-c2 2xl:flex 2xl:min-h-9 2xl:hover:bg-teinte">
              {s.libelle}
            </a>
          </li>
        ))}
      </ul>
    </nav>
  );
}
