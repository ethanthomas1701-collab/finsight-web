// Le site ne lit la session que côté serveur : aucun script de la page n'a besoin de ces cookies.
export const OPTIONS_COOKIE = {
  httpOnly: true,
  sameSite: "lax",
  secure: process.env.NODE_ENV === "production",
} as const;
