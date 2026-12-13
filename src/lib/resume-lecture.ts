// Lecture des résumés publiés. Séparé de resume.ts (qui utilise node:crypto) pour que les pages du site restent légères.

export const MODELE = "claude-haiku-5-5";

export type ResumeEntree = { texte: string; modele: string; genereLe: string; empreinte: string };
export type Resumes = Record<string, ResumeEntree>;

export function resumeDe(slug: string, resumes: Resumes): ResumeEntree | null {
  return resumes[slug] ?? null;
}
