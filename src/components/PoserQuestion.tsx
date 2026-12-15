"use client";
// Zone de question à l'IA sur une fiche. La réponse vient des seuls chiffres de la fiche et est contrôlée côté serveur.
import Link from "next/link";
import { useState } from "react";

type Etat = { etat: "repos" } | { etat: "attente" } | { etat: "reponse"; texte: string } | { etat: "erreur"; texte: string; connexion?: boolean };

const EXEMPLES = ["Comment évolue la marge nette ?", "Le chiffre d'affaires augmente-t-il ?", "Que montre le free cash flow ?"];

export function PoserQuestion({ slug, nom }: { slug: string; nom: string }) {
  const [question, setQuestion] = useState("");
  const [etat, setEtat] = useState<Etat>({ etat: "repos" });

  async function envoyer(q: string) {
    setEtat({ etat: "attente" });
    try {
      const rep = await fetch("/api/question", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ slug, question: q }),
      });
      const corps = (await rep.json()) as { reponse?: string; erreur?: string };
      if (rep.ok && corps.reponse) setEtat({ etat: "reponse", texte: corps.reponse });
      else setEtat({ etat: "erreur", texte: corps.erreur ?? "Réponse impossible.", connexion: rep.status === 401 });
    } catch {
      setEtat({ etat: "erreur", texte: "Service momentanément indisponible." });
    }
  }

  return (
    <section id="question" className="verre p-5" aria-labelledby="titre-question">
      <h2 id="titre-question" className="text-lg font-bold">Poser une question sur {nom}</h2>
      <p className="mt-1 text-sm text-doux">L&apos;IA répond uniquement à partir des chiffres de cette fiche, sans conseil ni prévision.</p>
      <form
        className="mt-3 flex flex-col gap-2 sm:flex-row"
        onSubmit={(e) => {
          e.preventDefault();
          void envoyer(question);
        }}
      >
        <label className="sr-only" htmlFor="champ-question">Votre question</label>
        <input
          id="champ-question"
          value={question}
          onChange={(e) => setQuestion(e.target.value)}
          maxLength={300}
          minLength={5}
          required
          placeholder="Votre question"
          className="champ min-h-11 min-w-0 flex-1 px-4"
        />
        <button type="submit" disabled={etat.etat === "attente"} className="btn btn-plein justify-center">
          {etat.etat === "attente" ? "Réponse en cours…" : "Demander"}
        </button>
      </form>
      <ul className="mt-2 flex flex-wrap gap-2 text-sm">
        {EXEMPLES.map((ex) => (
          <li key={ex}>
            <button type="button" className="rounded-full border border-bord bg-white/5 px-3.5 py-2 text-doux hover:bg-white/10 hover:text-encre" onClick={() => setQuestion(ex)}>{ex}</button>
          </li>
        ))}
      </ul>
      <div aria-live="polite" className="mt-3">
        {etat.etat === "reponse" && (
          <>
            <p>{etat.texte}</p>
            <p className="mt-2 text-sm text-doux">Réponse rédigée par IA à partir des chiffres de la fiche, vérifiée automatiquement. Ce n&apos;est pas un conseil.</p>
          </>
        )}
        {etat.etat === "erreur" && (
          <p role="alert">
            {etat.texte}{" "}
            {etat.connexion && <Link href="/connexion" className="font-semibold text-c2 underline">Se connecter</Link>}
          </p>
        )}
      </div>
    </section>
  );
}
