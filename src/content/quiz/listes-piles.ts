import type { QuizQuestion } from "@/lib/quiz/types";

const listes = { href: "/listes-piles/listes", label: "Les listes chaînées" };
const impl = { href: "/listes-piles/implementation", label: "Implémentation des piles" };

export const listesExtra: QuizQuestion[] = [
  {
    kind: "order",
    id: "listes-piles:x:ordre-cons",
    chapter: "listes-piles",
    q: "Remets dans l'ordre l'ajout de e en tête de la liste L (cons).",
    lang: "cpp",
    steps: ["Place *Q = new Place;", "Q->val = e;", "Q->suiv = L;", "L = Q;"],
    before: [
      [0, 1],
      [0, 2],
      [2, 3],
      [0, 3],
    ],
    explain: "On crée le nœud, on le remplit, et Q->suiv = L doit venir avant L = Q : sinon l'ancienne tête est perdue. Q->val = e peut se faire à tout moment après la création.",
    review: listes,
  },
  {
    kind: "order",
    id: "listes-piles:x:ordre-empiler",
    chapter: "listes-piles",
    q: "Remets dans l'ordre empiler(p, e) avec la structure du cours (champ prec).",
    lang: "cpp",
    steps: ["Place *nouveau = new Place;", "nouveau->val = e;", "nouveau->prec = p;", "p = nouveau;"],
    before: [
      [0, 1],
      [0, 2],
      [2, 3],
      [0, 3],
    ],
    explain: "nouveau->prec = p doit précéder p = nouveau : le nouveau sommet garde l'adresse de l'ancien. nouveau->val peut être rempli à tout moment après l'allocation.",
    review: impl,
  },
  {
    kind: "order",
    id: "listes-piles:x:ordre-ldc",
    chapter: "listes-piles",
    q: "Liste doublement chaînée : on insère Q entre P et son suivant S (S ≠ NULL). Remets les instructions dans un ordre correct.",
    lang: "cpp",
    steps: ["Q->prec = P;", "Q->suiv = P->suiv;", "P->suiv->prec = Q;", "P->suiv = Q;"],
    before: [
      [1, 3],
      [2, 3],
    ],
    explain: "P->suiv = Q doit être la dernière instruction qui utilise P->suiv : avant, il faut copier P->suiv dans Q->suiv et mettre à jour S->prec (P->suiv->prec). Q->prec = P peut se faire n'importe quand.",
    review: { href: "/annales/cc-2024#cc-2024-ex3", label: "Devoir 2023-2024, exercice 3" },
  },
  {
    kind: "output",
    id: "listes-piles:x:out-cons",
    chapter: "listes-piles",
    q: "Avec la structure Place du cours (val, suiv), qu'affiche ce code ?",
    code: `Liste L = NULL;
for (int i = 1; i <= 3; i++) {
    Place *Q = new Place;
    Q->val = i * 10;
    Q->suiv = L;
    L = Q;
}
for (Place *p = L; p != NULL; p = p->suiv)
    cout << p->val << " ";`,
    options: [["10 20 30"], ["30 20 10"], ["30"], ["10"]],
    answer: 1,
    explain: "Chaque nœud est ajouté en tête : après la boucle, L = 30 → 20 → 10. Le parcours part de la tête.",
    review: listes,
  },
  {
    kind: "qcm",
    id: "listes-piles:x:pile-pseudo",
    chapter: "listes-piles",
    q: "Que vaut sommet(P) à la fin ?",
    code: `P ← PileVide()
empiler(P, 4)
empiler(P, 9)
dépiler(P)
empiler(P, 1)
empiler(P, 6)
dépiler(P)`,
    lang: "pseudo",
    options: ["4", "9", "1", "6"],
    answer: 2,
    explain: "Contenu après chaque opération, du bas vers le sommet : [4], [4, 9], [4], [4, 1], [4, 1, 6], [4, 1]. Le sommet est 1.",
    review: { href: "/listes-piles/piles", label: "Les piles (LIFO)" },
  },
  {
    kind: "qcm",
    id: "listes-piles:x:cout-acces",
    chapter: "listes-piles",
    q: "Pour lire le k-ième élément, quelle structure est la plus rapide ?",
    options: ["Un tableau : accès direct T[k], Θ(1)", "Une liste chaînée : Θ(1) aussi", "Une liste chaînée : on suit k liens, Θ(k), alors que le tableau est en Θ(1)", "Une pile : sommet en Θ(1)"],
    answer: 2,
    explain: "Les éléments d'un tableau sont contigus : adresse = d + k × t. Dans une liste, il faut partir de la tête et suivre les liens suiv.",
    review: listes,
  },
];
