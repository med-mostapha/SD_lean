import type { QuizQuestion } from "@/lib/quiz/types";

const rev = { href: "/complexite/compter", label: "Compter les opérations" };
const croissance = { href: "/complexite/croissance", label: "Croissance des fonctions" };

export const complexiteExtra: QuizQuestion[] = [
  {
    kind: "order",
    id: "complexite:x:ordre-croissance",
    chapter: "complexite",
    q: "Range ces complexités de la plus rapide (la plus petite pour n grand) à la plus lente.",
    steps: ["Θ(1)", "Θ(log n)", "Θ(n)", "Θ(n log n)", "Θ(n²)"],
    explain: "Pour n = 1000 : 1 < log₂ n ≈ 10 < n = 1000 < n log n ≈ 10 000 < n² = 1 000 000.",
    review: croissance,
  },
  {
    kind: "output",
    id: "complexite:x:out-j-depuis-i",
    chapter: "complexite",
    q: "Qu'affiche ce code ?",
    code: `int c = 0;
for (int i = 0; i < 4; i++)
    for (int j = i; j < 4; j++)
        c++;
cout << c;`,
    options: [["16"], ["10"], ["6"], ["4"]],
    answer: 1,
    explain: "j va de i à 3 : 4 + 3 + 2 + 1 = 10 tours (la diagonale j = i est comptée, c'est n(n+1)/2 avec n = 4).",
    review: rev,
  },
  {
    kind: "output",
    id: "complexite:x:out-log",
    chapter: "complexite",
    q: "Qu'affiche ce code ?",
    code: `int c = 0;
for (int i = 1; i < 16; i = i * 2)
    c++;
cout << c;`,
    options: [["15"], ["8"], ["4"], ["16"]],
    answer: 2,
    explain: "i prend les valeurs 1, 2, 4, 8 (16 n'est pas < 16) : 4 tours. Quand i double à chaque tour, le nombre de tours est log₂ n : Θ(log n).",
    review: croissance,
  },
  {
    kind: "output",
    id: "complexite:x:out-double",
    chapter: "complexite",
    q: "Qu'affiche ce code ?",
    code: `int c = 0;
for (int i = 0; i < 3; i++)
    for (int j = 0; j < 5; j++)
        c = c + 1;
cout << c;`,
    options: [["8"], ["15"], ["9"], ["25"]],
    answer: 1,
    explain: "3 tours pour i, et 5 tours pour j à chaque fois : 3 × 5 = 15.",
    review: rev,
  },
  {
    kind: "qcm",
    id: "complexite:x:boucle-constante",
    chapter: "complexite",
    q: "Quelle est la complexité de ce code en fonction de n ?",
    code: `for (int i = 0; i < n; i++)
    for (int j = 0; j < 3; j++)
        s = s + T[i];`,
    options: ["Θ(1)", "Θ(n)", "Θ(n²)", "Θ(3ⁿ)"],
    answer: 1,
    explain: "La boucle intérieure fait toujours 3 tours, quel que soit n : 3n opérations, donc Θ(n). Une constante ne change pas l'ordre de grandeur.",
    review: rev,
  },
  {
    kind: "qcm",
    id: "complexite:x:moitie",
    chapter: "complexite",
    q: "Quelle est la complexité de ce code ?",
    code: `for (int i = 0; i < n; i++)
    for (int j = 0; j < n / 2; j++)
        c++;`,
    options: ["Θ(n)", "Θ(n log n)", "Θ(n²)", "Θ(n²/2), plus rapide que Θ(n²)"],
    answer: 2,
    explain: "n × n/2 = n²/2 opérations. Le facteur 1/2 est une constante : c'est Θ(n²).",
    review: { href: "/complexite/notations", label: "Notations O, Ω, Θ" },
  },
];
