export type ChapterSlug = "complexite" | "pointeurs" | "tris" | "listes-piles";

/** A part of a lesson that counts for progress: an animation played to the end, a game finished, a page read. */
export type LessonPart = { id: string; title: string };

export type Lesson = {
  slug: string;
  title: string;
  href: string;
  /** Parts marked as done with markSectionDone(chapter, part.id). */
  parts: LessonPart[];
  /** The lesson ends with a QCM: the lesson is "Terminé" once it is answered. */
  qcm: boolean;
};

export type Chapter = {
  slug: ChapterSlug;
  href: string;
  number: number;
  title: string;
  short: string; // label court pour la navigation
  description: string;
  lessons: Lesson[];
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
    lessons: [
      {
        slug: "compter",
        title: "Compter les opérations",
        href: "/complexite/compter",
        parts: [
          { id: "boucles", title: "Boucle simple et boucles imbriquées" },
          { id: "escalier", title: "Le tri par sélection : n(n-1)/2" },
        ],
        qcm: true,
      },
      {
        slug: "notations",
        title: "Notations O, Ω, Θ et cas",
        href: "/complexite/notations",
        parts: [
          { id: "notations", title: "Les trois notations" },
          { id: "cas", title: "Meilleur, moyen et pire cas" },
        ],
        qcm: true,
      },
      {
        slug: "croissance",
        title: "Croissance et récapitulatif",
        href: "/complexite/croissance",
        parts: [
          { id: "courbes", title: "Courbes de croissance" },
          { id: "course", title: "La course des algorithmes" },
        ],
        qcm: true,
      },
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
    lessons: [
      {
        slug: "bases",
        title: "Adresses, pointeurs et références",
        href: "/pointeurs/bases",
        parts: [
          { id: "adresses", title: "Les adresses" },
          { id: "pointeurs", title: "Les pointeurs" },
          { id: "references", title: "Les références" },
        ],
        qcm: true,
      },
      {
        slug: "parametres",
        title: "Passage des paramètres (swap)",
        href: "/pointeurs/parametres",
        parts: [
          { id: "swap", title: "Les trois versions de swap" },
          { id: "et-etoile", title: "Jeu : usage de & et *" },
        ],
        qcm: true,
      },
      {
        slug: "tableaux",
        title: "Pointeurs et tableaux",
        href: "/pointeurs/tableaux",
        parts: [
          { id: "memoire", title: "Un tableau en mémoire" },
          { id: "tableaux", title: "p + i, parcours, passage à une fonction" },
        ],
        qcm: true,
      },
      {
        slug: "dynamique",
        title: "Variables dynamiques et int **T",
        href: "/pointeurs/dynamique",
        parts: [
          { id: "dynamique", title: "new / delete, tableau dynamique" },
          { id: "matrice", title: "Le double tableau int **T" },
        ],
        qcm: true,
      },
      {
        slug: "taille-capacite",
        title: "Tableau partiellement rempli",
        href: "/pointeurs/taille-capacite",
        parts: [{ id: "taille-capacite", title: "Insérer, supprimer, lire" }],
        qcm: true,
      },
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
    lessons: [
      { slug: "introduction", title: "Introduction aux tris", href: "/tris", parts: [{ id: "introduction", title: "Lecture" }], qcm: false },
      { slug: "selection", title: "Tri par sélection", href: "/tris/selection", parts: [{ id: "selection", title: "Animation" }], qcm: true },
      { slug: "insertion", title: "Tri par insertion", href: "/tris/insertion", parts: [{ id: "insertion", title: "Animation" }], qcm: true },
      { slug: "bulles", title: "Tri à bulles", href: "/tris/bulles", parts: [{ id: "bulles", title: "Animation" }], qcm: true },
      { slug: "fusion", title: "Tri par fusion", href: "/tris/fusion", parts: [{ id: "fusion", title: "Animation" }], qcm: true },
      { slug: "comparer", title: "Comparer les 4 tris", href: "/tris/comparer", parts: [{ id: "comparer", title: "Course jusqu'au bout" }], qcm: false },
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
    lessons: [
      {
        slug: "listes",
        title: "Les listes chaînées",
        href: "/listes-piles/listes",
        parts: [
          { id: "construire", title: "Construire une liste avec cons" },
          { id: "parcours", title: "Parcourir depuis la tête" },
        ],
        qcm: true,
      },
      {
        slug: "operations",
        title: "Opérations et axiomes",
        href: "/listes-piles/operations",
        parts: [
          { id: "operations", title: "Les 7 opérations" },
          { id: "axiomes", title: "Les 5 axiomes" },
        ],
        qcm: true,
      },
      {
        slug: "piles",
        title: "Les piles (LIFO)",
        href: "/listes-piles/piles",
        parts: [
          { id: "lifo", title: "push et pop" },
          { id: "exemple", title: "L'exemple du cours" },
          { id: "appels", title: "La pile des appels" },
        ],
        qcm: true,
      },
      {
        slug: "implementation",
        title: "Implémentation des piles",
        href: "/listes-piles/implementation",
        parts: [
          { id: "empiler", title: "Empiler 10, 20, 30" },
          { id: "depiler", title: "Dépiler" },
        ],
        qcm: true,
      },
    ],
    accent: "ok",
  },
];

export const chapter = (slug: ChapterSlug) => chapters.find((c) => c.slug === slug)!;

export const lessonOf = (slug: ChapterSlug, lesson: string) => chapter(slug).lessons.find((l) => l.slug === lesson)!;

export const navLinks = [
  { href: "/", label: "Accueil" },
  ...chapters.map((c) => ({ href: c.href, label: c.short })),
  { href: "/annales", label: "Annales" },
  { href: "/quiz", label: "Quiz" },
];
