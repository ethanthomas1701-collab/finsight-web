// Abandonne une opération trop longue : un service en panne ne doit pas bloquer la page.
// La limite porte sur toute l'opération, parce que la bibliothèque Supabase réessaie d'elle-même.
export async function avecDelai<T>(travail: Promise<T>, ms = 8000): Promise<T> {
  let minuteur: ReturnType<typeof setTimeout> | undefined;
  const limite = new Promise<never>((_, rejeter) => {
    minuteur = setTimeout(() => rejeter(new Error("Délai dépassé")), ms);
  });
  try {
    return await Promise.race([travail, limite]);
  } finally {
    clearTimeout(minuteur);
  }
}
