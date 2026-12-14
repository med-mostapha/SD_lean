import type { QuizQuestion } from "@/lib/quiz/types";

const bases = { href: "/pointeurs/bases", label: "Adresses, pointeurs, références" };
const params = { href: "/pointeurs/parametres", label: "Passage de paramètres" };
const tableaux = { href: "/pointeurs/tableaux", label: "Pointeurs et tableaux" };

export const pointeursExtra: QuizQuestion[] = [
  {
    kind: "output",
    id: "pointeurs:x:out-etoile",
    chapter: "pointeurs",
    q: "Qu'affiche ce code ?",
    code: `int x = 5;
int *p = &x;
*p = 8;
cout << x << " " << *p;`,
    options: [["5 8"], ["8 8"], ["5 5"], ["8 5"]],
    answer: 1,
    explain: "p contient l'adresse de x : *p = 8 écrit dans x. x et *p désignent la même case.",
    review: bases,
  },
  {
    kind: "output",
    id: "pointeurs:x:out-p-plus",
    chapter: "pointeurs",
    q: "Qu'affiche ce code ?",
    code: `int T[4] = {10, 20, 30, 40};
int *p = T;
p++;
cout << *p << " " << *(p + 2);`,
    options: [["11 13"], ["20 40"], ["20 30"], ["10 30"]],
    answer: 1,
    explain: "p = T pointe sur T[0]. p++ avance d'une case : *p = T[1] = 20. *(p + 2) = T[3] = 40.",
    review: tableaux,
  },
  {
    kind: "output",
    id: "pointeurs:x:out-swap-valeur",
    chapter: "pointeurs",
    q: "Qu'affiche ce code ?",
    code: `void echange(int a, int b) {
    int t = a; a = b; b = t;
}
int main() {
    int x = 1, y = 2;
    echange(x, y);
    cout << x << " " << y;
}`,
    options: [["2 1"], ["1 2"], ["1 1"], ["2 2"]],
    answer: 1,
    explain: "Passage par valeur : a et b sont des copies. La fonction échange les copies, x et y ne changent pas.",
    review: params,
  },
  {
    kind: "output",
    id: "pointeurs:x:out-swap-ref",
    chapter: "pointeurs",
    q: "Qu'affiche ce code ?",
    code: `void echange(int &a, int &b) {
    int t = a; a = b; b = t;
}
int main() {
    int x = 1, y = 2;
    echange(x, y);
    cout << x << " " << y;
}`,
    options: [["2 1"], ["1 2"], ["1 1"], ["2 2"]],
    answer: 0,
    explain: "Passage par référence : a est un autre nom de x, b un autre nom de y. L'échange modifie x et y.",
    review: params,
  },
  {
    kind: "output",
    id: "pointeurs:x:out-reference",
    chapter: "pointeurs",
    q: "Qu'affiche ce code ?",
    code: `int a = 3;
int &r = a;
r = r + 4;
cout << a << " " << r;`,
    options: [["3 7"], ["7 7"], ["3 4"], ["7 4"]],
    answer: 1,
    explain: "r est une référence : un alias de a. r = r + 4 modifie a, qui vaut 7.",
    review: bases,
  },
  {
    kind: "output",
    id: "pointeurs:x:out-swap-ptr",
    chapter: "pointeurs",
    q: "Qu'affiche ce code ?",
    code: `void echange(int *a, int *b) {
    int t = *a; *a = *b; *b = t;
}
int main() {
    int x = 4, y = 9;
    echange(&x, &y);
    cout << x << " " << y;
}`,
    options: [["4 9"], ["9 4"], ["9 9"], ["l'adresse de x puis celle de y"]],
    answer: 1,
    explain: "On passe les adresses de x et y : *a et *b sont x et y eux-mêmes, l'échange les modifie.",
    review: params,
  },
  {
    kind: "order",
    id: "pointeurs:x:ordre-matrice",
    chapter: "pointeurs",
    q: "Remets dans l'ordre la création puis la libération d'une matrice int **T de nb_row lignes et nb_col colonnes.",
    lang: "cpp",
    steps: [
      "T = new int*[nb_row];",
      "for (int i = 0; i < nb_row; i++) T[i] = new int[nb_col];",
      "T[i][j] = … ;   // utiliser la matrice",
      "for (int i = 0; i < nb_row; i++) delete[] T[i];",
      "delete[] T;",
    ],
    explain: "On alloue d'abord le tableau de pointeurs, puis chaque ligne. On libère dans l'ordre inverse : les lignes d'abord, sinon on perd leurs adresses en supprimant T.",
    review: { href: "/pointeurs/dynamique", label: "Allocation dynamique" },
  },
  {
    kind: "order",
    id: "pointeurs:x:ordre-insertion",
    chapter: "pointeurs",
    q: "Remets dans l'ordre l'insertion de v à l'indice i d'un tableau partiellement rempli.",
    steps: [
      "Vérifier que taille < capacité",
      "Décaler tab[taille-1], …, tab[i] d'une case vers la droite (en partant de la fin)",
      "tab[i] = v",
      "taille++",
    ],
    before: [
      [0, 1],
      [1, 2],
      [0, 3],
    ],
    explain: "Il faut de la place, puis décaler avant d'écrire (sinon tab[i] est écrasé). taille++ peut se faire à la fin ou juste après la vérification.",
    review: { href: "/pointeurs/taille-capacite", label: "Taille et capacité" },
  },
];
