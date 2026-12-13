import type { SortAlgo } from "@/lib/algorithms/types";

/** A code line: [id of the step that highlights it, or null, text]. */
export type CodeLine = [string | null, string];
export type Listing = { title?: string; lines: CodeLine[] };

export type QcmQuestion = {
  q: string;
  options: string[];
  answer: number;
  explain: string;
};

export type SortLesson = {
  algo: SortAlgo;
  href: string;
  title: string;
  /** Section id in chapters.ts, for progress. */
  sectionId: string;
  intro: string;
  principle: string[];
  example: number[];
  exampleNote?: string;
  pseudo: Listing[];
  cpp: Listing[];
  /** Optimized variant (bubble sort only). */
  pseudoOptimized?: Listing[];
  cppOptimized?: Listing[];
  complexity: { best: string; average: string; worst: string; memory: string; notes: string[] };
  avantages: string[];
  inconvenients: string[];
  qcm: QcmQuestion[];
};

export const sortLessons: Record<SortAlgo, SortLesson> = {
  selection: {
    algo: "selection",
    href: "/tris/selection",
    title: "Tri par sélection",
    sectionId: "selection",
    intro: "On sélectionne le plus petit élément et on le met au début de la partie non triée.",
    principle: [
      "Chercher le plus petit élément de la partie non triée : c'est la sélection.",
      "Le mettre au début de la partie non triée (par un échange).",
      "Recommencer : le 2e plus petit va en 2e position, le 3e plus petit en 3e position, etc.",
    ],
    example: [10, 12, 25, 30, 2, 17, 4],
    pseudo: [
      {
        lines: [
          ["loop_i", "Pour i ← 0 à n-2 faire"],
          ["min_init", "    min ← i"],
          ["loop_j", "    Pour j ← i+1 à n-1 faire"],
          ["cmp", "        Si tab[j] < tab[min] alors"],
          ["min_set", "            min ← j"],
          [null, "        FinSi"],
          [null, "    FinPour"],
          ["check", "    Si min ≠ i alors"],
          ["swap", "        échanger(tab[i], tab[min])"],
          [null, "    FinSi"],
          [null, "FinPour"],
        ],
      },
    ],
    cpp: [
      {
        lines: [
          [null, "void triSelection(int tab[], int n) {"],
          ["loop_i", "    for (int i = 0; i < n - 1; i++) {"],
          ["min_init", "        int min = i;"],
          ["loop_j", "        for (int j = i + 1; j < n; j++)"],
          ["cmp", "            if (tab[j] < tab[min])"],
          ["min_set", "                min = j;"],
          ["check", "        if (min != i)"],
          ["swap", "            echanger(&tab[i], &tab[min]);"],
          [null, "    }"],
          [null, "}"],
        ],
      },
    ],
    complexity: {
      best: "O(n²)",
      average: "O(n²)",
      worst: "O(n²)",
      memory: "En place (pas de mémoire supplémentaire)",
      notes: [
        "Le tri par sélection fait toujours le même nombre de comparaisons, que le tableau soit déjà trié ou non.",
        "1er tour : n-1 comparaisons, 2e tour : n-2, … dernier tour : 1.",
        "Total : (n-1) + (n-2) + … + 1 = n(n-1)/2 comparaisons, donc O(n²) dans tous les cas.",
      ],
    },
    avantages: ["Simple à comprendre et à implémenter.", "Ne nécessite pas de mémoire supplémentaire (tri en place)."],
    inconvenients: ["Très lent pour les grandes listes (O(n²)).", "Inefficace sur les grands tableaux."],
    qcm: [
      {
        q: "Combien de comparaisons fait le tri par sélection sur un tableau de 7 éléments ?",
        options: ["6", "7", "21", "49"],
        answer: 2,
        explain: "6 + 5 + 4 + 3 + 2 + 1 = 21 = n(n-1)/2 avec n = 7.",
      },
      {
        q: "Si le tableau est déjà trié, le tri par sélection…",
        options: [
          "s'arrête après le premier tour",
          "fait toujours n(n-1)/2 comparaisons",
          "fait n-1 comparaisons",
          "ne fait aucune comparaison",
        ],
        answer: 1,
        explain: "Il cherche quand même le minimum à chaque tour : le nombre de comparaisons ne dépend pas de l'ordre.",
      },
      {
        q: "T = [10, 12, 25, 30, 2, 17, 4]. Quel est le tableau après l'étape 1 ?",
        options: [
          "[2, 12, 25, 30, 10, 17, 4]",
          "[2, 4, 25, 30, 10, 17, 12]",
          "[10, 12, 25, 30, 2, 17, 4]",
          "[2, 10, 12, 25, 30, 17, 4]",
        ],
        answer: 0,
        explain: "Le minimum est 2 (indice 4) : on l'échange avec T[0] = 10.",
      },
      {
        q: "Pourquoi teste-t-on « Si min ≠ i » avant d'échanger ?",
        options: [
          "Pour éviter un échange inutile quand le minimum est déjà à sa place",
          "Pour éviter une erreur de compilation",
          "Pour rendre le tri stable",
          "Pour passer en O(n log n)",
        ],
        answer: 0,
        explain: "Si min = i, l'élément est déjà au bon endroit : l'échanger avec lui-même ne sert à rien.",
      },
    ],
  },

  insertion: {
    algo: "insertion",
    href: "/tris/insertion",
    title: "Tri par insertion",
    sectionId: "insertion",
    intro: "Le tri du joueur de cartes : on insère chaque élément à sa place dans la partie déjà triée.",
    principle: [
      "La partie triée de départ est le premier élément.",
      "On prend l'élément suivant (la valeur à insérer) et on l'insère à sa place dans la partie déjà triée.",
      "Pour lui faire de la place, on décale d'une case vers la droite les éléments plus grands que lui.",
      "À la fin de la i-ème itération, les i+1 premiers éléments sont triés.",
    ],
    example: [10, 12, 5, 30, 2, 17, 4],
    pseudo: [
      {
        lines: [
          ["loop_i", "Pour i ← 1 à n-1 faire"],
          ["take", "    valeur ← tab[i]"],
          ["take", "    j ← i-1"],
          ["cmp", "    Tant que j ≥ 0 et tab[j] > valeur faire"],
          ["shift", "        tab[j+1] ← tab[j]"],
          ["shift", "        j ← j-1"],
          [null, "    FinTantQue"],
          ["insert", "    tab[j+1] ← valeur"],
          [null, "FinPour"],
        ],
      },
    ],
    cpp: [
      {
        lines: [
          [null, "void triInsertion(int tab[], int n) {"],
          ["loop_i", "    for (int i = 1; i < n; i++) {"],
          ["take", "        int valeur = tab[i];"],
          ["take", "        int j = i - 1;"],
          ["cmp", "        while (j >= 0 && tab[j] > valeur) {"],
          ["shift", "            tab[j + 1] = tab[j];"],
          ["shift", "            j--;"],
          [null, "        }"],
          ["insert", "        tab[j + 1] = valeur;"],
          [null, "    }"],
          [null, "}"],
        ],
      },
    ],
    complexity: {
      best: "O(n)",
      average: "O(n²)",
      worst: "O(n²)",
      memory: "En place (peu de mémoire utilisée)",
      notes: [
        "On ne parcourt pas forcément toute la partie triée : le meilleur, le moyen et le pire cas sont différents.",
        "Meilleur cas : tableau déjà trié. Une seule comparaison par élément, aucun décalage : n-1 comparaisons, O(n).",
        "Pire cas : tableau trié à l'envers. Chaque élément est inséré au début, tous les éléments triés sont décalés : n(n-1)/2 comparaisons, O(n²).",
      ],
    },
    avantages: ["Très efficace pour les petites listes ou les listes presque triées.", "Tri en place, donc peu de mémoire utilisée."],
    inconvenients: ["Lent pour les grandes listes non triées (O(n²)).", "Peu adapté aux grands ensembles de données."],
    qcm: [
      {
        q: "Quel est le meilleur cas du tri par insertion ?",
        options: ["Un tableau trié à l'envers", "Un tableau déjà trié", "Un tableau aléatoire", "Il n'y a pas de meilleur cas"],
        answer: 1,
        explain: "Si le tableau est déjà trié, chaque valeur est comparée une seule fois et ne bouge pas : O(n).",
      },
      {
        q: "T = [5, 10, 12, 30, 2, 17, 4]. À l'étape 4, on insère 2. Combien d'éléments sont décalés ?",
        options: ["1", "2", "3", "4"],
        answer: 3,
        explain: "5, 10, 12 et 30 sont tous plus grands que 2 : ils sont décalés tous les quatre.",
      },
      {
        q: "Pourquoi sauvegarde-t-on tab[i] dans « valeur » avant la boucle ?",
        options: [
          "Parce que le premier décalage écrase tab[i]",
          "Pour compter les comparaisons",
          "Parce que i change dans la boucle",
          "Ce n'est pas nécessaire",
        ],
        answer: 0,
        explain: "Le premier décalage fait tab[i] ← tab[i-1] : sans la variable valeur, l'élément à insérer serait perdu.",
      },
      {
        q: "Dans le pire cas, la complexité du tri par insertion est…",
        options: ["O(1)", "O(n)", "O(n log n)", "O(n²)"],
        answer: 3,
        explain: "Tableau inversé : 1 + 2 + … + (n-1) = n(n-1)/2 comparaisons et décalages.",
      },
    ],
  },

  bulles: {
    algo: "bulles",
    href: "/tris/bulles",
    title: "Tri à bulles",
    sectionId: "bulles",
    intro: "On compare les éléments voisins deux à deux et on les permute s'ils ne sont pas dans l'ordre.",
    principle: [
      "Parcourir le tableau en comparant deux à deux les éléments successifs ; les permuter s'ils ne sont pas dans l'ordre.",
      "Après le premier parcours, le plus grand élément est à sa position définitive : il n'a plus à être traité.",
      "On parcourt à nouveau le reste du tableau en s'arrêtant à l'avant-dernier élément, etc.",
      "On répète tant que des permutations sont effectuées.",
    ],
    example: [12, 10, 5, 30, 2, 17],
    exampleNote: "Le code de la diapositive 24 fait toujours n-1 itérations. La version optimisée s'arrête dès qu'une itération ne fait aucun échange.",
    pseudo: [
      {
        lines: [
          ["loop_i", "Pour i ← 0 à n-2 faire"],
          ["loop_j", "    Pour j ← 0 à n-i-2 faire"],
          ["cmp", "        Si tab[j] > tab[j+1] alors"],
          ["swap", "            échanger(tab[j], tab[j+1])"],
          [null, "        FinSi"],
          [null, "    FinPour"],
          [null, "FinPour"],
        ],
      },
    ],
    pseudoOptimized: [
      {
        lines: [
          ["loop_i", "Pour i ← 0 à n-2 faire"],
          ["loop_i", "    echange ← faux"],
          ["loop_j", "    Pour j ← 0 à n-i-2 faire"],
          ["cmp", "        Si tab[j] > tab[j+1] alors"],
          ["swap", "            échanger(tab[j], tab[j+1])"],
          ["swap", "            echange ← vrai"],
          [null, "        FinSi"],
          [null, "    FinPour"],
          ["stop", "    Si non echange alors sortir"],
          [null, "FinPour"],
        ],
      },
    ],
    cpp: [
      {
        lines: [
          [null, "void triBulle(int T[], int taille) {"],
          ["loop_i", "    for (int i = 0; i < taille - 1; i++)"],
          ["loop_j", "        for (int j = 0; j < taille - i - 1; j++)"],
          ["cmp", "            if (T[j] > T[j + 1])"],
          ["swap", "                echanger(&T[j], &T[j + 1]);"],
          [null, "}"],
          [null, ""],
          [null, "void echanger(int *a, int *b) {"],
          ["swap", "    int tmp = *a;"],
          ["swap", "    *a = *b;"],
          ["swap", "    *b = tmp;"],
          [null, "}"],
        ],
      },
    ],
    cppOptimized: [
      {
        lines: [
          [null, "void triBulle(int T[], int taille) {"],
          ["loop_i", "    for (int i = 0; i < taille - 1; i++) {"],
          ["loop_i", "        bool echange = false;"],
          ["loop_j", "        for (int j = 0; j < taille - i - 1; j++)"],
          ["cmp", "            if (T[j] > T[j + 1]) {"],
          ["swap", "                echanger(&T[j], &T[j + 1]);"],
          ["swap", "                echange = true;"],
          [null, "            }"],
          ["stop", "        if (!echange) break;"],
          [null, "    }"],
          [null, "}"],
        ],
      },
    ],
    complexity: {
      best: "O(n) (version optimisée)",
      average: "O(n²)",
      worst: "O(n²)",
      memory: "En place",
      notes: [
        "Meilleur cas : le tableau est déjà trié, aucun élément n'est déplacé. La version optimisée s'arrête après un seul parcours (n-1 comparaisons).",
        "Pire cas : le tableau est trié dans l'ordre inverse, chaque comparaison provoque un échange : O(n²).",
        "Sans l'optimisation, le code fait toujours n(n-1)/2 comparaisons.",
      ],
    },
    avantages: [
      "Facile à comprendre et à implémenter.",
      "Peut s'arrêter plus tôt si le tableau devient trié avant la fin (version optimisée).",
    ],
    inconvenients: ["Très lent, O(n²), même comparé aux autres tris simples.", "Réalise beaucoup d'échanges inutiles."],
    qcm: [
      {
        q: "Après la 1re itération du tri à bulles, quel élément est forcément à sa place ?",
        options: ["Le plus petit", "Le plus grand", "Le premier", "Aucun"],
        answer: 1,
        explain: "Le plus grand « remonte » de comparaison en comparaison jusqu'à la dernière case.",
      },
      {
        q: "T = [12, 10, 5, 30, 2, 17]. Quel est le tableau après l'itération 1 ?",
        options: ["[10, 5, 12, 2, 17, 30]", "[10, 12, 5, 30, 2, 17]", "[5, 10, 2, 12, 17, 30]", "[2, 5, 10, 12, 17, 30]"],
        answer: 0,
        explain: "12↔10, 12↔5, 12 et 30 restent, 30↔2, 30↔17 : [10, 5, 12, 2, 17, 30].",
      },
      {
        q: "Dans triBulle, pourquoi la boucle de j s'arrête-t-elle à taille - i - 1 ?",
        options: [
          "Les i derniers éléments sont déjà à leur place définitive",
          "Pour éviter de sortir du tableau seulement",
          "Pour trier dans l'ordre décroissant",
          "C'est une erreur",
        ],
        answer: 0,
        explain: "Après i itérations, les i plus grands sont à la fin : inutile de les comparer à nouveau (et j+1 reste dans le tableau).",
      },
      {
        q: "Quand la version optimisée s'arrête-t-elle ?",
        options: [
          "Après exactement n-1 itérations",
          "Dès qu'une itération ne fait aucun échange",
          "Quand le plus petit est au début",
          "Après n/2 itérations",
        ],
        answer: 1,
        explain: "Aucun échange pendant un parcours signifie que tous les voisins sont dans l'ordre : le tableau est trié.",
      },
    ],
  },

  fusion: {
    algo: "fusion",
    href: "/tris/fusion",
    title: "Tri par fusion",
    sectionId: "fusion",
    intro: "Diviser pour régner : on coupe en deux, on trie chaque moitié, puis on fusionne.",
    principle: [
      "Inventé en 1948 par Goldstine et von Neumann ; il applique le principe « diviser pour régner ».",
      "Si le tableau n'a qu'un élément, il est trié.",
      "Sinon : trier la première moitié T[deb..mil], trier la seconde moitié T[mil+1..fin], puis fusionner ces deux sous-tableaux triés.",
      "Fusionner (interclasser) deux suites déjà triées est facile : on compare leurs premiers éléments et on prend le plus petit, dans un tableau temporaire T1.",
    ],
    example: [4, 7, 3, 9, 1, 2, 5],
    exampleNote:
      "Le schéma de la diapositive 29 coupe [4, 7, 3, 9, 1, 2, 5] en 3 + 4 éléments. Le pseudo-code, avec mil ← (deb+fin)/2 (division entière), coupe en 4 + 3 : c'est ce que l'animation suit. Le résultat final est le même.",
    pseudo: [
      {
        title: "Tri_Fusion",
        lines: [
          [null, "Fonction Tri_Fusion(Var T, deb, fin)"],
          ["cond", "    Si deb < fin alors"],
          ["mil", "        mil ← (deb + fin) / 2"],
          [null, "        Tri_Fusion(T, deb, mil)"],
          [null, "        Tri_Fusion(T, mil+1, fin)"],
          ["f_init", "        Fusion(T, deb, mil, fin)"],
          [null, "    FinSi"],
        ],
      },
      {
        title: "Fusion",
        lines: [
          [null, "Procédure Fusion(Var T, deb, mil, fin)"],
          ["f_init", "    i ← deb ; j ← mil + 1"],
          [null, "    Pour k ← deb à fin faire"],
          ["f_cmp", "        Si (j > fin) ou (i ≤ mil et T[i] ≤ T[j]) alors"],
          ["f_left", "            T1[k] ← T[i] ; i ← i + 1"],
          [null, "        Sinon"],
          ["f_right", "            T1[k] ← T[j] ; j ← j + 1"],
          [null, "        FinSi"],
          [null, "    FinPour"],
          ["copy", "    Copier(T, T1, deb, fin)"],
        ],
      },
    ],
    cpp: [
      {
        lines: [
          [null, "int T1[100]; // tableau temporaire"],
          [null, ""],
          [null, "void fusion(int T[], int deb, int mil, int fin) {"],
          ["f_init", "    int i = deb, j = mil + 1;"],
          [null, "    for (int k = deb; k <= fin; k++) {"],
          ["f_cmp", "        if (j > fin || (i <= mil && T[i] <= T[j]))"],
          ["f_left", "            T1[k] = T[i++];"],
          [null, "        else"],
          ["f_right", "            T1[k] = T[j++];"],
          [null, "    }"],
          ["copy", "    for (int k = deb; k <= fin; k++) T[k] = T1[k];"],
          [null, "}"],
          [null, ""],
          [null, "void triFusion(int T[], int deb, int fin) {"],
          ["cond", "    if (deb < fin) {"],
          ["mil", "        int mil = (deb + fin) / 2;"],
          [null, "        triFusion(T, deb, mil);"],
          [null, "        triFusion(T, mil + 1, fin);"],
          ["f_init", "        fusion(T, deb, mil, fin);"],
          [null, "    }"],
          [null, "}"],
        ],
      },
    ],
    complexity: {
      best: "O(n log n)",
      average: "O(n log n)",
      worst: "O(n log n)",
      memory: "Mémoire supplémentaire : le tableau temporaire T1 (n cases)",
      notes: [
        "On coupe le tableau en deux à chaque niveau : il y a environ log₂ n niveaux de découpage.",
        "À chaque niveau, les fusions parcourent en tout les n éléments : environ n opérations par niveau.",
        "Total : de l'ordre de n log n comparaisons. C'est un tri optimal parmi les tris par comparaison.",
      ],
    },
    avantages: [
      "Très rapide pour les grandes listes : O(n log n).",
      "Stable : deux éléments égaux gardent leur ordre d'origine.",
    ],
    inconvenients: [
      "Nécessite de la mémoire supplémentaire pour fusionner les sous-listes.",
      "Plus complexe à implémenter que les tris simples.",
    ],
    qcm: [
      {
        q: "Quelle est la complexité du tri par fusion dans le pire cas ?",
        options: ["O(n)", "O(n log n)", "O(n²)", "O(log n)"],
        answer: 1,
        explain: "log₂ n niveaux de découpage × n opérations de fusion par niveau.",
      },
      {
        q: "Dans Tri_Fusion(T, 0, 6), quelle est la valeur de mil ?",
        options: ["2", "3", "4", "3,5"],
        answer: 1,
        explain: "mil ← (0 + 6) / 2 = 3 (division entière).",
      },
      {
        q: "On fusionne [3, 4, 7, 9] et [1, 2, 5]. Quel élément est copié en premier dans T1 ?",
        options: ["3", "1", "9", "5"],
        answer: 1,
        explain: "On compare les premiers éléments 3 et 1 : on prend le plus petit, 1.",
      },
      {
        q: "Quel est l'inconvénient principal du tri par fusion ?",
        options: [
          "Il est O(n²)",
          "Il n'est pas stable",
          "Il a besoin d'un tableau temporaire (mémoire supplémentaire)",
          "Il ne marche pas sur les tableaux de taille impaire",
        ],
        answer: 2,
        explain: "La fusion se fait dans T1, puis on recopie dans T : il faut n cases en plus.",
      },
    ],
  },
};

export const sortOrder: SortAlgo[] = ["selection", "insertion", "bulles", "fusion"];

export const summaryTable = sortOrder.map((a) => ({
  algo: a,
  title: sortLessons[a].title,
  href: sortLessons[a].href,
  ...sortLessons[a].complexity,
  enPlace: a !== "fusion",
  stable: a !== "selection",
}));
