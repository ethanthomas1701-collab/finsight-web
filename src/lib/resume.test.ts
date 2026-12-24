import { describe, expect, test } from "vitest";
import type { Exercice, Fiche } from "./entreprises";
import { construireFaits, empreinte, resumeDe, valider } from "./resume";

const exercice = (annee: number, o: Partial<Exercice> = {}): Exercice => ({
  annee,
  dateFin: `${annee}-12-31`,
  accession: null,
  chiffreAffaires: null,
  resultatNet: null,
  margeNette: null,
  freeCashFlow: null,
  currentRatio: null,
  capitauxPropres: null,
  passifSurCapitaux: null,
  croissanceCa: null,
  ...o,
});

const fiche: Fiche = {
  slug: "test",
  nom: "Test SA",
  pays: "FR",
  financier: false,
  cik: "1",
  devise: "EUR",
  anomalies: [],
  exercices: [
    exercice(2022, { chiffreAffaires: 10e9 }),
    exercice(2023, { chiffreAffaires: 11.5e9, resultatNet: 1.8e9, margeNette: 15.7 }),
    exercice(2024, { chiffreAffaires: 11.9e9, resultatNet: 2.0e9, margeNette: 16.8, currentRatio: 1.4, croissanceCa: 3.0 }),
    exercice(2025, { chiffreAffaires: 12.5e9, resultatNet: 2.5e9, margeNette: 20, currentRatio: 1.5, croissanceCa: 5.2 }),
  ],
};

describe("construireFaits", () => {
  const faits = construireFaits(fiche);

  test("commence par l'entreprise et la devise", () => {
    expect(faits[0]).toBe("Entreprise : Test SA. Montants en euros.");
  });

  test("garde les trois derniers exercices", () => {
    expect(faits.some((l) => l.startsWith("2022 :"))).toBe(false);
    for (const a of [2023, 2024, 2025]) expect(faits.some((l) => l.startsWith(`${a} :`))).toBe(true);
  });

  test("omet les valeurs absentes", () => {
    expect(faits).toContain(
      "2025 : chiffre d'affaires 12,5 Md€ ; résultat net 2,5 Md€ ; marge nette 20,0 % ; current ratio 1,50",
    );
  });

  test("ajoute les variations déjà calculées, signées", () => {
    expect(faits[faits.length - 1]).toBe(
      "Variations 2025 par rapport à 2024 : chiffre d'affaires +5,2 % ; résultat net +0,5 Md€ ; marge nette +3,2 points",
    );
  });

  test("pas de ligne de variations sans l'exercice précédent", () => {
    const sans2024 = { ...fiche, exercices: fiche.exercices.filter((e) => e.annee !== 2024) };
    expect(construireFaits(sans2024).some((l) => l.startsWith("Variations"))).toBe(false);
  });

  test("n'affiche jamais de tiret de donnée absente", () => {
    expect(faits.join("\n")).not.toContain("—");
  });
});

describe("valider", () => {
  const faits = construireFaits(fiche);

  test("accepte un texte conforme", () => {
    const texte =
      "En 2025, le chiffre d'affaires atteint 12,5 Md€, en hausse de 5,2 %. La marge nette gagne 3,2 points, à 20,0 %.";
    expect(valider(texte, faits)).toEqual([]);
  });

  test("refuse un nombre absent des faits", () => {
    const problemes = valider("Le chiffre d'affaires atteint 13,1 Md€. La marge est stable.", faits);
    expect(problemes.some((p) => p.startsWith("nombre absent des faits : "))).toBe(true);
  });

  test("accepte un nombre négatif et des milliers séparés par une espace", () => {
    const f = ["Variations 2025 par rapport à 2024 : marge nette −0,8 point ; chiffre d'affaires 1 234,5 Md€"];
    expect(valider("La marge nette recule de −0,8 point. Le chiffre d'affaires est de 1 234,5 Md€.", f)).toEqual([]);
    expect(valider("Le chiffre d'affaires est de 1 234,5 Md€. La marge recule de 0,8 point.", f)).toEqual([]);
    expect(valider("Le chiffre d'affaires est de 1 234,5 Md€. La marge recule de 0,8 point.", f)).toEqual([]);
  });

  test.each(["acheter", "vendre", "recommand", "conseil", "investir", "opportunité", "sous-évalu", "sur-évalu", "ACHETER"])(
    "refuse le mot interdit %s",
    (mot) => {
      const problemes = valider(`Le groupe est solide. Il faut ${mot} maintenant.`, faits);
      expect(problemes.some((p) => p.startsWith("mot interdit : "))).toBe(true);
    },
  );

  test("refuse un texte trop long, trop court ou avec trop de phrases", () => {
    const long = `Une phrase. ${Array(95).fill("mot").join(" ")}.`;
    const court = "Une seule phrase.";
    const phrases = "A b. A b. A b. A b. A b. A b.";
    for (const texte of [long, court, phrases]) {
      expect(valider(texte, faits).some((p) => p.startsWith("longueur : "))).toBe(true);
    }
  });

  test("refuse un texte en anglais", () => {
    const problemes = valider("Le chiffre augmente. The revenue and net income rose.", faits);
    expect(problemes.some((p) => p.startsWith("langue : "))).toBe(true);
  });
});

describe("empreinte", () => {
  test("stable, change avec les faits, 64 caractères hexadécimaux", () => {
    const a = empreinte(["a", "b"]);
    expect(a).toBe(empreinte(["a", "b"]));
    expect(a).not.toBe(empreinte(["a", "c"]));
    expect(a).toMatch(/^[0-9a-f]{64}$/);
  });
});

describe("resumeDe", () => {
  const entree = { texte: "t", modele: "m", genereLe: "2026-12-13", empreinte: "e" };
  test("renvoie null sans résumé, l'entrée sinon", () => {
    expect(resumeDe("inconnu", {})).toBeNull();
    expect(resumeDe("a", { a: entree })).toBe(entree);
  });
});

test("un résumé qui parle au lecteur des « faits fournis » est refusé", () => {
  const faits = ["2025 : résultat net 12,2 Md€"];
  const texte = "Le résultat net atteint 12,2 Md€ en 2025. Les faits fournis ne contiennent pas de chiffre d'affaires.";
  expect(valider(texte, faits)).toContain("formule interne : ne parle pas des faits fournis ni de ce qui manque");
});
