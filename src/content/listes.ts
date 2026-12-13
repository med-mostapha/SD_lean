import { lessonOf } from "./chapters";
import type { QcmQuestion } from "./tris";

export type LpLessonSlug = "listes" | "operations" | "piles" | "implementation";

export type LpLesson = { slug: LpLessonSlug; intro: string; qcm: QcmQuestion[] };

export const lpLessons: LpLesson[] = [
  {
    slug: "listes",
    intro: "Une liste chaînée simple est une collection dynamique de nœuds : chaque nœud contient une valeur et un pointeur vers le nœud suivant.",
    qcm: [
      {
        q: "Que contient un nœud d'une liste chaînée simple ?",
        options: ["Une valeur et l'adresse du nœud suivant", "Uniquement une valeur", "Une valeur et son rang", "Un tableau de valeurs"],
        answer: 0,
        explain: "struct Place { int val; struct Place *suiv; } : une valeur (val) et un pointeur vers le nœud suivant (suiv).",
      },
      {
        q: "Vers quoi pointe le champ suiv du dernier nœud ?",
        options: ["Vers la tête", "Vers lui-même", "Vers NULL", "Vers l'avant-dernier nœud"],
        answer: 2,
        explain: "Le dernier nœud pointe vers NULL : cela indique la fin de la liste.",
      },
      {
        q: "Dans typedef Place* Liste;, que représente Liste ?",
        options: ["Une structure qui contient tous les nœuds", "Un pointeur vers un nœud (le premier)", "Un tableau de Place", "Un entier"],
        answer: 1,
        explain: "Liste est un raccourci pour Place* : une liste est désignée par un pointeur vers son premier nœud.",
      },
      {
        q: "Les nœuds d'une liste chaînée sont-ils contigus en mémoire ?",
        options: ["Oui, comme un tableau", "Non, ils peuvent être éparpillés dans la mémoire", "Seulement les deux premiers", "Oui, si la liste est triée"],
        answer: 1,
        explain: "Les nœuds ne sont pas stockés de façon contiguë (contrairement aux tableaux) : chacun connaît l'adresse du suivant.",
      },
      {
        q: "Comment atteindre le 3e élément d'une liste chaînée ?",
        options: ["Directement, comme T[2]", "En partant de la tête et en suivant suiv deux fois", "En partant de la queue", "C'est impossible"],
        answer: 1,
        explain: "L'accès est séquentiel : on part de la tête et on suit la fonction succ (le champ suiv).",
      },
    ],
  },
  {
    slug: "operations",
    intro: "Le type Liste a sept opérations (ListeVide, tête, Contenu, Cons, Succ, Premier, Fin) et cinq axiomes qui disent comment elles se combinent.",
    qcm: [
      {
        q: "Quelle est la signature de tête ?",
        options: ["Liste → Élément", "Liste → Place", "Place → Place", "Liste → Liste"],
        answer: 1,
        explain: "tête retourne la position (la Place) du premier nœud, pas sa valeur.",
      },
      {
        q: "L = [10, 20, 30]. Que vaut Cons(L, 5) ?",
        options: ["[10, 20, 30, 5]", "[5, 10, 20, 30]", "[5]", "[10, 20, 30]"],
        answer: 1,
        explain: "Cons ajoute un nouvel élément au début de la liste.",
      },
      {
        q: "L = [10, 20, 30]. Que vaut Fin(L) ?",
        options: ["30", "[30]", "[20, 30]", "[10, 20]"],
        answer: 2,
        explain: "Fin retourne la liste sans son premier élément.",
      },
      {
        q: "Quel axiome dit que premier(L) = contenu(tête(L)) ?",
        options: ["Axiome 1", "Axiome 2", "Axiome 3", "Axiome 5"],
        answer: 2,
        explain: "Axiome 3 : la valeur du premier élément est le contenu du premier nœud.",
      },
      {
        q: "Que vaut premier(listevide) ?",
        options: ["0", "NULL", "Il n'est pas défini", "La valeur du dernier élément"],
        answer: 2,
        explain: "Axiome 1 : tête(listevide), fin(listevide) et premier(listevide) ne sont pas définis.",
      },
      {
        q: "L = [7, 9, 11]. Que vaut tête(fin(L)) ?",
        options: ["Le nœud contenant 7", "Le nœud contenant 9", "Le nœud contenant 11", "NULL"],
        answer: 1,
        explain: "Axiome 5 : tête(fin(L)) = succ(tête(L)), le nœud contenant 9.",
      },
    ],
  },
  {
    slug: "piles",
    intro: "Une pile est une liste où les éléments sont ajoutés et retirés d'un seul côté, le sommet. Le dernier ajouté est le premier sorti : LIFO.",
    qcm: [
      {
        q: "Que signifie LIFO ?",
        options: ["Last In, First Out : le dernier ajouté est le premier sorti", "First In, First Out", "Le plus petit sort en premier", "On peut retirer n'importe quel élément"],
        answer: 0,
        explain: "Comme une pile d'assiettes : on retire toujours celle du dessus, la dernière posée.",
      },
      {
        q: "push(10), push(5), push(7), puis pop(). Quelle valeur est retirée ?",
        options: ["10", "5", "7", "Aucune"],
        answer: 2,
        explain: "7 est le dernier entré, donc le premier sorti.",
      },
      {
        q: "P vide ; empiler(P, 100) ; empiler(P, 17) ; dépiler(P) ; afficher(sommet(P)). Qu'est-ce qui s'affiche ?",
        options: ["17", "100", "VRAI", "Rien"],
        answer: 1,
        explain: "dépiler retire 17 ; le nouveau sommet est 100.",
      },
      {
        q: "Quelle est la différence entre sommet(P) et dépiler(P) ?",
        options: [
          "sommet consulte la valeur du haut sans la retirer, dépiler la retire",
          "Aucune différence",
          "sommet retire l'élément du bas",
          "dépiler ajoute un élément",
        ],
        answer: 0,
        explain: "sommet(P) consulte la valeur située au sommet sans la supprimer.",
      },
      {
        q: "f(3) appelle f(2), qui appelle f(1), qui appelle f(0). Quel appel se termine en premier ?",
        options: ["f(3)", "f(2)", "f(1)", "f(0)"],
        answer: 3,
        explain: "f(0) est au sommet de la pile d'exécution : il finit en premier, puis on remonte f(1), f(2), f(3).",
      },
    ],
  },
  {
    slug: "implementation",
    intro: "Une pile chaînée : chaque Place contient une valeur et un pointeur prec vers l'élément précédent ; la Pile est un pointeur vers le sommet.",
    qcm: [
      {
        q: "Dans struct Place { int val; Place *prec; }, que contient prec ?",
        options: ["L'adresse de l'élément précédent (en dessous dans la pile)", "La valeur précédente", "L'adresse du sommet", "Le nombre d'éléments"],
        answer: 0,
        explain: "prec est un pointeur qui contient l'adresse de l'élément précédent.",
      },
      {
        q: "Que vaut p pour une pile vide ?",
        options: ["0 élément mais une adresse valide", "NULL", "-1", "L'adresse du premier élément"],
        answer: 1,
        explain: "pileVide : P ← NULL.",
      },
      {
        q: "Dans empiler, quel est l'ordre correct ?",
        options: [
          "nouveau->prec = p; puis p = nouveau;",
          "p = nouveau; puis nouveau->prec = p;",
          "p = p->prec; puis nouveau->prec = p;",
          "L'ordre n'a pas d'importance",
        ],
        answer: 0,
        explain: "Si on fait p = nouveau en premier, nouveau->prec = p ferait pointer le nœud sur lui-même : on perdrait l'ancien sommet.",
      },
      {
        q: "On empile 10, 20 puis 30. Que donne la chaîne à partir de p ?",
        options: ["p → [10] → [20] → [30 | NULL]", "p → [30] → [20] → [10 | NULL]", "p → [30 | NULL]", "p → [20] → [30] → [10]"],
        answer: 1,
        explain: "p pointe sur le dernier empilé, 30 ; chaque prec mène vers l'élément empilé avant.",
      },
      {
        q: "Pourquoi garde-t-on l'adresse du sommet dans q avant p = q->prec quand on dépile ?",
        options: ["Pour pouvoir libérer le nœud avec delete q", "Pour le remettre dans la pile", "Ce n'est pas nécessaire", "Pour compter les éléments"],
        answer: 0,
        explain: "Après p = q->prec, plus aucune variable ne pointe sur l'ancien sommet : sans q, on ne pourrait plus le libérer (fuite de mémoire).",
      },
    ],
  },
];

export const lpLesson = (slug: LpLessonSlug) => lpLessons.find((l) => l.slug === slug)!;
export const lpTitle = (slug: LpLessonSlug) => lessonOf("listes-piles", slug).title;

export function lpNav(slug: LpLessonSlug) {
  const i = lpLessons.findIndex((l) => l.slug === slug);
  const at = (k: number) => ({ href: lessonOf("listes-piles", lpLessons[k].slug).href, label: lpTitle(lpLessons[k].slug) });
  const prev = i > 0 ? at(i - 1) : { href: "/listes-piles", label: "Sommaire du chapitre" };
  const next = i < lpLessons.length - 1 ? at(i + 1) : { href: "/quiz", label: "Le quiz" };
  return { prev, next };
}

export const lpCrumbs = (slug: LpLessonSlug) => [{ href: "/listes-piles", label: "Listes chaînées & piles" }, { label: lpTitle(slug) }];

/** Slide 55: the stack structure, line by line. */
export const pileStructTable: [string, string, string][] = [
  ["typedef struct Place Place;", "Donne le nom Place à la structure pour éviter d'écrire struct Place à chaque utilisation.", "Créer un alias"],
  ["struct Place", "Déclare une structure appelée Place.", "Définir une case de la pile"],
  ["int val;", "Déclare une variable entière qui stocke la valeur de l'élément.", "Stocker une valeur"],
  ["Place *prec;", "Déclare un pointeur qui contient l'adresse de l'élément précédent.", "Relier les éléments"],
  ["typedef Place* Pile;", "Crée le type Pile, qui est un pointeur vers une structure Place.", "Représenter la pile"],
];

/** Slide 56. */
export const pileNotions: [string, string, string][] = [
  ["Place", "Une case de la pile.", "Une case contenant 10"],
  ["val", "La valeur stockée dans une case.", "val = 10"],
  ["prec", "Pointeur vers la case précédente.", "prec pointe vers la case 20"],
  ["*", "Indique un pointeur dans une déclaration.", "Place *prec"],
  ["Pile", "Pointeur vers le sommet de la pile.", "Pile P"],
  ["NULL", "Indique qu'il n'y a pas d'élément précédent.", "prec = NULL"],
];
