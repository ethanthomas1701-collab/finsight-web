// GET /api/export/<slug> : les chiffres d'une fiche en CSV, réservés aux comptes connectés.
import { ENTREPRISES } from "@/lib/entreprises";
import { versCsv } from "@/lib/export";
import { creerClientServeur } from "@/lib/supabase";

export async function GET(requete: Request, contexte: { params: Promise<{ slug: string }> }) {
  const { slug } = await contexte.params;
  const fiche = ENTREPRISES.find((f) => f.slug === slug);
  if (!fiche) return new Response("Entreprise inconnue.", { status: 404 });

  let connecte = false;
  try {
    const { data } = await (await creerClientServeur()).auth.getUser();
    connecte = Boolean(data.user);
  } catch {
    return new Response("Service momentanément indisponible.", { status: 503 });
  }
  if (!connecte) return Response.redirect(new URL("/connexion", requete.url), 303);

  return new Response(versCsv(fiche), {
    headers: {
      "content-type": "text/csv; charset=utf-8",
      "content-disposition": `attachment; filename="finsight-${fiche.slug}.csv"`,
    },
  });
}
