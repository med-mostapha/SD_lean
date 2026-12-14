import type { QuizQuestion } from "@/lib/quiz/types";

export const trisExtra: QuizQuestion[] = [
  {
    kind: "order",
    id: "tris:x:ordre-fusion",
    chapter: "tris",
    q: "Remets dans l'ordre les étapes du tri par fusion de T[deb..fin].",
    steps: [
      "Si deb < fin : calculer mil = (deb + fin) / 2",
      "Trier T[deb..mil] (appel récursif)",
      "Trier T[mil+1..fin] (appel récursif)",
      "Fusionner les deux moitiés triées dans le tableau temporaire T1",
      "Recopier T1 dans T[deb..fin]",
    ],
    before: [
      [0, 1],
      [0, 2],
      [1, 3],
      [2, 3],
      [3, 4],
    ],
    explain: "Diviser, trier chaque moitié (l'ordre des deux appels ne change rien), puis fusionner dans T1 et recopier.",
    review: { href: "/tris/fusion", label: "Tri par fusion" },
  },
  {
    kind: "order",
    id: "tris:x:ordre-insertion",
    chapter: "tris",
    q: "Remets dans l'ordre une étape i du tri par insertion.",
    steps: [
      "x ← T[i]   (on mémorise la valeur à insérer)",
      "j ← i - 1",
      "Tant que j ≥ 0 et T[j] > x : T[j+1] ← T[j] ; j ← j - 1",
      "T[j+1] ← x",
    ],
    before: [
      [0, 2],
      [1, 2],
      [2, 3],
    ],
    explain: "On mémorise x avant les décalages, sinon T[i] est écrasé. On décale les éléments plus grands vers la droite, puis on pose x dans la case libérée.",
    review: { href: "/tris/insertion", label: "Tri par insertion" },
  },
  {
    kind: "output",
    id: "tris:x:out-selection",
    chapter: "tris",
    q: "Ce code fait une seule étape (i = 0) du tri par sélection. Qu'affiche-t-il ?",
    code: `int T[5] = {7, 3, 9, 1, 5};
int min = 0;
for (int j = 1; j < 5; j++)
    if (T[j] < T[min]) min = j;
int t = T[0]; T[0] = T[min]; T[min] = t;
for (int k = 0; k < 5; k++) cout << T[k] << " ";`,
    options: [["1 3 9 7 5"], ["1 3 5 7 9"], ["3 7 9 1 5"], ["1 7 3 9 5"]],
    answer: 0,
    explain: "Le minimum est 1 (indice 3). On l'échange avec T[0] = 7 : seuls 7 et 1 changent de place.",
    review: { href: "/tris/selection", label: "Tri par sélection" },
  },
  {
    kind: "output",
    id: "tris:x:out-bulles",
    chapter: "tris",
    q: "Ce code fait une seule itération du tri à bulles. Qu'affiche-t-il ?",
    code: `int T[5] = {5, 1, 4, 2, 8};
for (int j = 0; j < 4; j++)
    if (T[j] > T[j + 1]) {
        int t = T[j]; T[j] = T[j + 1]; T[j + 1] = t;
    }
for (int k = 0; k < 5; k++) cout << T[k] << " ";`,
    options: [["1 2 4 5 8"], ["1 4 2 5 8"], ["1 5 4 2 8"], ["5 1 4 2 8"]],
    answer: 1,
    explain: "5 > 1 : échange → 1 5 4 2 8 ; 5 > 4 → 1 4 5 2 8 ; 5 > 2 → 1 4 2 5 8 ; 5 < 8. Le plus grand élément « remonte » à la fin.",
    review: { href: "/tris/bulles", label: "Tri à bulles" },
  },
  {
    kind: "qcm",
    id: "tris:x:deja-trie",
    chapter: "tris",
    q: "Le tableau est déjà trié. Quel tri fait le moins de comparaisons (versions du cours) ?",
    options: ["Tri par sélection", "Tri par insertion", "Tri à bulles sans arrêt anticipé", "Tri par fusion"],
    answer: 1,
    explain: "Le tri par insertion ne fait qu'une comparaison par élément quand le tableau est trié : n-1 comparaisons, Θ(n). La sélection et les bulles (sans arrêt) font toujours n(n-1)/2 ; la fusion fait Θ(n log n).",
    review: { href: "/complexite/notations", label: "Meilleur et pire cas" },
  },
];
