export type ChapterSlug = "complexite" | "pointeurs" | "tris" | "listes-piles";

export type Chapter = {
  slug: ChapterSlug;
  href: string;
  number: number;
  title: string;
  short: string; // label court pour la navigation
  description: string;
  /** Sections de la leçon : sert à calculer la progression. */
  sections: { id: string; title: string }[];
  /** Couleur d'accent (variable CSS du thème). */
  accent: "active" | "ptr" | "cmp" | "ok";
};

export const chapters: Chapter[] = [
  {
    slug: "complexite",
    href: "/complexite",
    number: 1,
    title: "La complexité",
    short: "Complexité",
    description:
      "Mesurer le coût d'un algorithme : compter les opérations, notations O, Θ, Ω, meilleur et pire cas.",
    sections: [
      { id: "pourquoi", title: "Pourquoi mesurer ?" },
      { id: "compter", title: "Compter les opérations" },
      { id: "notations", title: "Notations O, Θ, Ω" },
      { id: "cas", title: "Meilleur, moyen et pire cas" },
      { id: "croissance", title: "Courbes de croissance" },
      { id: "resume", title: "Tableau récapitulatif" },
    ],
    accent: "cmp",
  },
  {
    slug: "pointeurs",
    href: "/pointeurs",
    number: 2,
    title: "Pointeurs & tableaux",
    short: "Pointeurs",
    description:
      "Adresses, &, *, références, passage de paramètres, tableaux en mémoire, p+i, new/delete et int **T.",
    sections: [
      { id: "adresses", title: "Les adresses" },
      { id: "pointeurs", title: "Les pointeurs" },
      { id: "references", title: "Les références" },
      { id: "swap", title: "Passage des paramètres (swap)" },
      { id: "et-etoile", title: "Usage de & et *" },
      { id: "tableaux", title: "Pointeurs et tableaux" },
      { id: "dynamique", title: "Variables dynamiques" },
      { id: "matrice", title: "Le double tableau int **T" },
      { id: "taille-capacite", title: "Taille et capacité" },
    ],
    accent: "ptr",
  },
  {
    slug: "tris",
    href: "/tris",
    number: 3,
    title: "Les algorithmes de tri",
    short: "Tris",
    description:
      "Tri par sélection, par insertion, à bulles et par fusion : chaque itération animée, pas à pas.",
    sections: [
      { id: "introduction", title: "Introduction" },
      { id: "selection", title: "Tri par sélection" },
      { id: "insertion", title: "Tri par insertion" },
      { id: "bulles", title: "Tri à bulles" },
      { id: "fusion", title: "Tri par fusion" },
      { id: "comparer", title: "Comparer les tris" },
    ],
    accent: "active",
  },
  {
    slug: "listes-piles",
    href: "/listes-piles",
    number: 4,
    title: "Listes chaînées & piles",
    short: "Listes & piles",
    description:
      "Nœuds et pointeurs, tête et successeur, axiomes, piles LIFO avec push et pop.",
    sections: [
      { id: "listes", title: "Les listes chaînées" },
      { id: "operations", title: "Opérations" },
      { id: "axiomes", title: "Les axiomes" },
      { id: "piles", title: "Les piles (LIFO)" },
      { id: "push-pop", title: "Implémentation : push et pop" },
    ],
    accent: "ok",
  },
];

export const navLinks = [
  { href: "/", label: "Accueil" },
  ...chapters.map((c) => ({ href: c.href, label: c.short })),
  { href: "/quiz", label: "Quiz" },
];
