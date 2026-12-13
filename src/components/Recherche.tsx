"use client";

import { useId, useState } from "react";
import { useRouter } from "next/navigation";
import { chercher, type Cible } from "@/lib/recherche";

const NOM_PAYS = { US: "États-Unis", FR: "France" } as const;

export function Recherche({ cibles }: { cibles: Cible[] }) {
  const routeur = useRouter();
  const id = useId();
  const [valeur, setValeur] = useState("");
  const [ouvert, setOuvert] = useState(false);
  const [actif, setActif] = useState(-1);

  const resultats = chercher(cibles, valeur);
  const afficher = ouvert && valeur.trim() !== "";
  const idOption = (i: number) => `${id}-option-${i}`;

  function aller(cible: Cible) {
    setOuvert(false);
    setValeur("");
    setActif(-1);
    routeur.push(`/entreprises/${cible.slug}`);
  }

  function touche(e: React.KeyboardEvent<HTMLInputElement>) {
    if (e.key === "ArrowDown" && resultats.length > 0) {
      e.preventDefault();
      setOuvert(true);
      setActif((actif + 1) % resultats.length);
    } else if (e.key === "ArrowUp" && resultats.length > 0) {
      e.preventDefault();
      setOuvert(true);
      setActif(actif <= 0 ? resultats.length - 1 : actif - 1);
    } else if (e.key === "Enter" && resultats.length > 0) {
      e.preventDefault();
      aller(resultats[actif >= 0 ? actif : 0]);
    } else if (e.key === "Escape") {
      e.preventDefault(); // un champ « search » efface sa saisie sur Échap : on la garde
      setOuvert(false);
      setActif(-1);
    }
  }

  return (
    <div
      className="relative w-full sm:w-64"
      onBlur={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget)) setOuvert(false);
      }}
    >
      <label htmlFor={`${id}-champ`} className="sr-only">
        Chercher une entreprise
      </label>
      <input
        id={`${id}-champ`}
        type="search"
        role="combobox"
        autoComplete="off"
        placeholder="Chercher une entreprise"
        aria-expanded={afficher}
        aria-controls={`${id}-liste`}
        aria-autocomplete="list"
        aria-activedescendant={afficher && actif >= 0 ? idOption(actif) : undefined}
        value={valeur}
        onChange={(e) => {
          setValeur(e.target.value);
          setOuvert(true);
          setActif(-1);
        }}
        onFocus={() => setOuvert(true)}
        onKeyDown={touche}
        className="min-h-11 w-full rounded-xs border border-trait bg-carte px-3 text-sm placeholder:text-doux"
      />
      {afficher && (
        <div
          id={`${id}-liste`}
          className="absolute left-0 right-0 top-full z-30 mt-1 overflow-hidden rounded-xs border border-trait bg-carte shadow-lg"
        >
          {resultats.length === 0 ? (
            <p role="status" className="p-3 text-sm text-doux">
              Aucune entreprise ne correspond. Nous couvrons 8 entreprises en accès libre.
            </p>
          ) : (
            <ul role="listbox" aria-label="Entreprises">
              {resultats.map((c, i) => (
                <li
                  key={c.slug}
                  id={idOption(i)}
                  role="option"
                  aria-selected={i === actif}
                  onMouseDown={(e) => e.preventDefault()}
                  onClick={() => aller(c)}
                  onMouseEnter={() => setActif(i)}
                  className={`flex min-h-11 cursor-pointer items-center justify-between gap-3 px-3 text-sm ${
                    i === actif ? "bg-c1/40" : ""
                  }`}
                >
                  <span className="font-semibold">{c.nom}</span>
                  <span className="text-doux">{NOM_PAYS[c.pays]}</span>
                </li>
              ))}
            </ul>
          )}
        </div>
      )}
    </div>
  );
}
