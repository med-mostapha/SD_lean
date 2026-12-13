import { lessonOf } from "./chapters";
import type { QcmQuestion } from "./tris";

export type CxLessonSlug = "compter" | "notations" | "croissance";

export type CxLesson = { slug: CxLessonSlug; intro: string; qcm: QcmQuestion[] };

export const cxLessons: CxLesson[] = [
  {
    slug: "compter",
    intro: "Le temps d'exécution dépend de la machine. On mesure plutôt le nombre d'opérations élémentaires, en fonction de la taille n des données.",
    qcm: [
      {
        q: "Pourquoi compter les opérations plutôt que mesurer le temps en secondes ?",
        options: [
          "Parce que le temps dépend de la machine, du langage et du compilateur",
          "Parce que compter est plus rapide que chronométrer",
          "Parce que le temps est toujours le même",
          "Parce qu'un programme n'a pas de durée",
        ],
        answer: 0,
        explain: "Le nombre d'opérations ne dépend que de l'algorithme et de la taille n : on peut comparer deux algorithmes sans les exécuter sur la même machine.",
      },
      {
        q: "for (int i = 0; i < n; i++) s = s + T[i]; Combien d'opérations ?",
        options: ["1", "n", "n²", "n(n-1)/2"],
        answer: 1,
        explain: "Le corps de la boucle est exécuté n fois, 1 opération à chaque fois : n opérations, Θ(n).",
      },
      {
        q: "Deux boucles imbriquées de 0 à n-1. Combien de fois le corps est-il exécuté ?",
        options: ["n", "2n", "n²", "n + n"],
        answer: 2,
        explain: "Pour chacun des n tours de i, la boucle sur j fait n tours : n × n = n².",
      },
      {
        q: "Tri par sélection, n = 6 : combien de comparaisons ?",
        options: ["6", "15", "30", "36"],
        answer: 1,
        explain: "(n-1) + (n-2) + … + 1 = n(n-1)/2 = 6 × 5 / 2 = 15.",
      },
      {
        q: "Le tri par sélection d'un tableau déjà trié fait-il moins de comparaisons ?",
        options: ["Oui, n-1 seulement", "Non, toujours n(n-1)/2", "Oui, aucune", "Ça dépend des valeurs"],
        answer: 1,
        explain: "Le tri par sélection fait toujours le même nombre de comparaisons, qu'importe si le tableau est déjà trié ou pas : O(n²) dans tous les cas.",
      },
    ],
  },
  {
    slug: "notations",
    intro: "O donne une borne supérieure, Ω une borne inférieure, Θ les deux à la fois. Le coût peut aussi changer selon les données : meilleur, moyen et pire cas.",
    qcm: [
      {
        q: "f(n) = O(g(n)) signifie que…",
        options: [
          "f grandit au plus aussi vite que g (à une constante près)",
          "f grandit au moins aussi vite que g",
          "f et g sont égales",
          "f est toujours plus petite que g, pour tout n",
        ],
        answer: 0,
        explain: "O est une borne supérieure : à partir d'un certain n₀, f(n) ≤ c·g(n).",
      },
      {
        q: "f(n) = 3n² + 10n + 20. Quelle écriture est la plus précise ?",
        options: ["f(n) = O(n³)", "f(n) = Θ(n²)", "f(n) = Θ(n)", "f(n) = Ω(n³)"],
        answer: 1,
        explain: "Le terme dominant est 3n² : f est encadrée par 3n² et 5n² pour n ≥ 7, donc Θ(n²). O(n³) est vrai mais moins précis.",
      },
      {
        q: "Quel est le meilleur cas du tri par insertion ?",
        options: ["Tableau inversé : n(n-1)/2 comparaisons", "Tableau déjà trié : n-1 comparaisons", "Tableau aléatoire", "Il n'y a pas de meilleur cas"],
        answer: 1,
        explain: "Si le tableau est trié, chaque élément est comparé une seule fois à son voisin et ne bouge pas : n-1 comparaisons, Θ(n).",
      },
      {
        q: "Quel est le pire cas du tri à bulles ?",
        options: ["Le tableau est trié", "Le tableau est trié dans l'ordre inverse", "Tous les éléments sont égaux", "Le tableau a un seul élément"],
        answer: 1,
        explain: "Dans l'ordre inverse, chaque comparaison provoque un échange : la complexité est O(n²).",
      },
      {
        q: "Insérer un élément au début d'un tableau partiellement rempli coûte…",
        options: ["Θ(1)", "Θ(taille)", "Θ(log taille)", "Θ(capacité²)"],
        answer: 1,
        explain: "Il faut décaler tous les éléments d'une case : taille décalages.",
      },
    ],
  },
  {
    slug: "croissance",
    intro: "1, log n, n, n log n, n² : pour de petits n la différence se voit à peine, pour de grands n elle devient énorme.",
    qcm: [
      {
        q: "Rangez du plus lent au plus rapide à grandir : n², log n, n log n, n.",
        options: ["log n, n, n log n, n²", "n, log n, n², n log n", "log n, n log n, n, n²", "n², n log n, n, log n"],
        answer: 0,
        explain: "log n < n < n log n < n² pour n assez grand.",
      },
      {
        q: "À 10⁹ opérations par seconde, combien de temps pour n² opérations avec n = 10⁶ ?",
        options: ["1 milliseconde", "1 seconde", "environ 17 minutes", "1 an"],
        answer: 2,
        explain: "n² = 10¹² opérations, soit 10¹² / 10⁹ = 1000 secondes ≈ 16,7 minutes. Avec n log n, il faudrait environ 0,02 seconde.",
      },
      {
        q: "Quel tri du cours a une complexité O(n log n) ?",
        options: ["Sélection", "Insertion", "Bulles", "Fusion"],
        answer: 3,
        explain: "Le tri par fusion est un tri optimal sur les tableaux, de complexité O(n log n).",
      },
      {
        q: "Si n double, combien de fois plus d'opérations pour un algorithme en Θ(n²) ?",
        options: ["2 fois", "4 fois", "n fois", "Le même nombre"],
        answer: 1,
        explain: "(2n)² = 4n² : le nombre d'opérations est multiplié par 4.",
      },
      {
        q: "Quelle opération est en Θ(1) sur un tableau ?",
        options: ["Accès à l'élément T[i]", "Recherche d'une valeur", "Insertion au début", "Tri"],
        answer: 0,
        explain: "L'adresse de T[i] = d + i × t se calcule directement : temps constant, quel que soit i.",
      },
    ],
  },
];

export const cxLesson = (slug: CxLessonSlug) => cxLessons.find((l) => l.slug === slug)!;

export const cxTitle = (slug: CxLessonSlug) => lessonOf("complexite", slug).title;

export function cxNav(slug: CxLessonSlug) {
  const i = cxLessons.findIndex((l) => l.slug === slug);
  const prev = i > 0 ? { href: lessonOf("complexite", cxLessons[i - 1].slug).href, label: cxTitle(cxLessons[i - 1].slug) } : { href: "/complexite", label: "Sommaire du chapitre" };
  const next =
    i < cxLessons.length - 1
      ? { href: lessonOf("complexite", cxLessons[i + 1].slug).href, label: cxTitle(cxLessons[i + 1].slug) }
      : { href: "/pointeurs", label: "Chapitre suivant : pointeurs & tableaux" };
  return { prev, next };
}

export const cxCrumbs = (slug: CxLessonSlug) => [{ href: "/complexite", label: "La complexité" }, { label: cxTitle(slug) }];
