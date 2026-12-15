// Résumé d'une fiche, rédigé par IA et vérifié automatiquement (voir la page Méthodologie).

export function Resume({ texte, genereLe }: { texte: string; genereLe: string }) {
  return (
    <section id="resume" className="verre p-5">
      <h2 className="text-lg font-bold">Résumé</h2>
      <p className="mt-2">{texte}</p>
      <p className="mt-2 text-sm text-doux">
        Rédigé par IA à partir des chiffres de cette fiche, vérifié automatiquement. Généré le{" "}
        {genereLe.split("-").reverse().join("/")}.
      </p>
    </section>
  );
}
