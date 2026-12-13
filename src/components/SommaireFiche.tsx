// Sommaire collant d'une fiche : des ancres vers les sections. Sur téléphone il défile à l'horizontale.

const SECTIONS = [
  { id: "chiffres", libelle: "Chiffres" },
  { id: "evolution", libelle: "Évolution" },
  { id: "signaux", libelle: "Signaux" },
  { id: "qualite", libelle: "Qualité des données" },
  { id: "sources", libelle: "Sources" },
];

export function SommaireFiche() {
  return (
    <nav
      aria-label="Sections de la fiche"
      className="sticky top-0 z-10 -mx-4 overflow-x-auto sm:mx-0 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden border-b border-trait bg-fond/95 px-4 backdrop-blur sm:top-[45px] sm:px-0"
    >
      <ul className="flex gap-1 whitespace-nowrap text-sm font-semibold">
        {SECTIONS.map((s) => (
          <li key={s.id}>
            <a href={`#${s.id}`} className="inline-flex min-h-11 items-center rounded-xs px-3 hover:text-c2">
              {s.libelle}
            </a>
          </li>
        ))}
      </ul>
    </nav>
  );
}
