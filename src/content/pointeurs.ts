import type { QcmQuestion } from "./tris";

export type PtrLessonSlug = "bases" | "parametres" | "tableaux" | "dynamique" | "taille-capacite";

export type PtrLesson = {
  slug: PtrLessonSlug;
  href: string;
  title: string;
  intro: string;
  qcm: QcmQuestion[];
};

export const ptrLessons: PtrLesson[] = [
  {
    slug: "bases",
    href: "/pointeurs/bases",
    title: "Adresses, pointeurs et références",
    intro: "La mémoire est faite de cases numérotées. Un pointeur est une variable qui contient l'adresse d'une autre variable.",
    qcm: [
      {
        q: "Que contient un pointeur ?",
        options: ["Une valeur entière quelconque", "L'adresse d'une autre variable", "Une copie de la variable pointée", "Le nom d'une variable"],
        answer: 1,
        explain: "Un pointeur est une variable contenant l'adresse d'une autre variable.",
      },
      {
        q: "int x = 0; int *p = &x; *p = 5; Que vaut x ?",
        options: ["0", "5", "L'adresse de x", "Erreur de compilation"],
        answer: 1,
        explain: "*p désigne la variable pointée par p, c'est-à-dire x : *p = 5 met 5 dans x.",
      },
      {
        q: "Comment initialiser proprement un pointeur qui ne pointe encore sur rien ?",
        options: ["int *p = 0x0000;", "int *p;", "int *p = nullptr;", "int *p = &p;"],
        answer: 2,
        explain: "Un pointeur s'initialise à nullptr : aucune case mémoire n'est pointée. Sans initialisation, p contient une adresse indéterminée.",
      },
      {
        q: "int *ip; double *dp; Laquelle de ces instructions est illégale ?",
        options: ["dp = ip;", "*dp = *ip;", "ip = nullptr;", "dp = nullptr;"],
        answer: 0,
        explain: "Un pointeur est toujours lié au type sur lequel il pointe : ip et dp ne sont pas de même type. *dp = *ip est correct (conversion implicite de l'int en double).",
      },
      {
        q: "int n = 10; int &r = n; r = 20; Que vaut n ?",
        options: ["10", "20", "30", "Erreur : r n'est pas initialisée"],
        answer: 1,
        explain: "r est un alias de n : ils ont la même adresse. Modifier r modifie n.",
      },
      {
        q: "Laquelle de ces affirmations est vraie pour une référence ?",
        options: ["Elle peut valoir nullptr", "Elle peut changer de variable cible", "Elle est liée une seule fois, à la déclaration", "Il faut écrire *r pour accéder à la valeur"],
        answer: 2,
        explain: "Une référence ne peut être initialisée qu'une seule fois, à la déclaration. Toute autre affectation modifie la variable référencée.",
      },
    ],
  },
  {
    slug: "parametres",
    href: "/pointeurs/parametres",
    title: "Passage des paramètres (swap)",
    intro: "Pourquoi la version « naïve » de swap ne marche pas, et comment la corriger par référence ou par pointeurs.",
    qcm: [
      {
        q: "void swap(int a, int b) échange a et b. Après swap(x, y), x et y sont-ils échangés ?",
        options: ["Oui", "Non : la fonction échange des copies", "Seulement si x < y", "Erreur de compilation"],
        answer: 1,
        explain: "En passage par valeur, la fonction reçoit des copies. Les copies disparaissent à la fin de la fonction ; x et y restent inchangés.",
      },
      {
        q: "Avec void swap(int *a, int *b), comment appelle-t-on la fonction pour échanger x et y ?",
        options: ["swap(x, y);", "swap(*x, *y);", "swap(&x, &y);", "swap(&&x, &&y);"],
        answer: 2,
        explain: "La fonction attend des adresses : on passe &x et &y.",
      },
      {
        q: "Dans void swap(int &a, int &b), que sont a et b ?",
        options: ["Des copies de x et y", "Des alias (autres noms) de x et y", "Des pointeurs vers x et y", "Des adresses"],
        answer: 1,
        explain: "int &a déclare une référence : a est un autre nom pour la variable passée en argument.",
      },
      {
        q: "Dans cout << *pa;, que signifie * ?",
        options: ["Pointeur sur…", "Référence sur…", "Adresse de…", "Valeur pointée par…"],
        answer: 3,
        explain: "* utilisé avec un pointeur déjà déclaré signifie « valeur pointée par ».",
      },
      {
        q: "Dans int &ra = a;, que signifie & ?",
        options: ["Adresse de…", "Référence sur…", "Pointeur sur…", "ET logique"],
        answer: 1,
        explain: "& dans une déclaration (avec un type) signifie « référence sur ». Utilisé avec une variable déjà déclarée, il signifie « adresse de ».",
      },
    ],
  },
  {
    slug: "tableaux",
    href: "/pointeurs/tableaux",
    title: "Pointeurs et tableaux",
    intro: "Le nom d'un tableau est un pointeur constant vers son premier élément : T ≡ &T[0]. On peut donc parcourir un tableau avec un pointeur.",
    qcm: [
      {
        q: "int T[4]; Que vaut T ?",
        options: ["T[0]", "&T[0]", "4", "&T[3]"],
        answer: 1,
        explain: "Le nom du tableau est un pointeur constant vers le premier élément : T ≡ &T[0].",
      },
      {
        q: "Le tableau commence à d = 1000 et un int occupe t = 4 octets. Quelle est l'adresse de T[3] ?",
        options: ["1003", "1004", "1012", "1016"],
        answer: 2,
        explain: "Adresse de T[i] = d + i × t = 1000 + 3 × 4 = 1012. T[3] occupe les cases 1012 → 1015.",
      },
      {
        q: "int *p = T; Que vaut *(p + 2) ?",
        options: ["T[0] + 2", "T[2]", "L'adresse de T[0] plus 2 octets", "T[1]"],
        answer: 1,
        explain: "p + 2 avance de 2 éléments (pas de 2 octets) : *(p + 2) ≡ p[2] ≡ T[2].",
      },
      {
        q: "On passe un tableau à une fonction f(int *V, int n). Que se passe-t-il ?",
        options: ["Le tableau est recopié", "La fonction reçoit l'adresse du premier élément et peut modifier le tableau", "La fonction ne peut pas modifier le tableau", "Il faut obligatoirement une référence"],
        answer: 1,
        explain: "Le passage se fait par valeur… de l'adresse : il n'y a pas de recopie du contenu (gain de temps) et la fonction peut modifier le tableau.",
      },
      {
        q: "Pourquoi l'accès à T[i] est-il en Θ(1) ?",
        options: [
          "Parce que le tableau est trié",
          "Parce que l'adresse d + i × t se calcule directement",
          "Parce qu'on parcourt les i premières cases",
          "Parce que i est petit",
        ],
        answer: 1,
        explain: "Les éléments sont consécutifs et de même taille : l'adresse de T[i] se calcule en une opération, quel que soit i.",
      },
    ],
  },
  {
    slug: "dynamique",
    href: "/pointeurs/dynamique",
    title: "Variables dynamiques et int **T",
    intro: "new réserve de la mémoire pendant l'exécution, delete la libère. Avec un double pointeur, on construit une matrice dont la taille est choisie à l'exécution.",
    qcm: [
      {
        q: "int *p; p = new int; *p = 12; Où se trouve la variable *p ?",
        options: ["Dans la variable p", "Dans une case allouée dynamiquement (le tas)", "Nulle part", "Dans un registre"],
        answer: 1,
        explain: "new réserve une case dont l'adresse est décidée par la machine pendant l'exécution ; p contient cette adresse.",
      },
      {
        q: "Après delete p;, que peut-on dire de *p ?",
        options: ["*p vaut 0", "*p est illégal jusqu'à une prochaine allocation", "p vaut automatiquement nullptr", "La case est libérée en sortie de bloc"],
        answer: 1,
        explain: "La mémoire est libérée : l'expression *p est illégale jusqu'à une nouvelle allocation (p = new int;).",
      },
      {
        q: "Comment libérer un tableau alloué par T = new int[n]; ?",
        options: ["delete T;", "delete [] T;", "free T;", "T = nullptr;"],
        answer: 1,
        explain: "Un tableau dynamique se libère avec delete [] T;.",
      },
      {
        q: "int **T = new int*[nb_row]; Quel est le type de chaque case T[i] ?",
        options: ["int", "int*", "int**", "int[]"],
        answer: 1,
        explain: "Le premier tableau est un tableau de pointeurs sur des entiers : chaque case est de type int*.",
      },
      {
        q: "Dans quel ordre libérer une matrice int **T ?",
        options: ["delete [] T; puis delete [] T[i];", "delete [] T[i]; pour chaque ligne, puis delete [] T;", "delete T; suffit", "On ne libère que les lignes"],
        answer: 1,
        explain: "On libère d'abord chaque ligne, puis le tableau de pointeurs. Dans l'autre sens, on perdrait les adresses des lignes.",
      },
    ],
  },
  {
    slug: "taille-capacite",
    href: "/pointeurs/taille-capacite",
    title: "Tableau partiellement rempli",
    intro: "On réserve une capacité, et on range les valeurs au début du tableau : taille ≤ capacité. Insérer ou supprimer coûte des décalages.",
    qcm: [
      {
        q: "int tab[10]; int taille = 4; Que vaut la capacité ?",
        options: ["4", "6", "10", "14"],
        answer: 2,
        explain: "La capacité est l'espace total réservé : 10 cases. taille est le nombre d'éléments remplis (4).",
      },
      {
        q: "Quelles cases sont utilisées ?",
        options: ["0 … capacité − 1", "0 … taille − 1", "taille … capacité − 1", "1 … taille"],
        answer: 1,
        explain: "Les valeurs sont rangées au début : indices 0 … taille − 1 utilisés, taille … capacité − 1 libres.",
      },
      {
        q: "Quel est le coût d'une insertion au début du tableau ?",
        options: ["Θ(1)", "Θ(taille)", "Θ(capacité)", "Θ(i)"],
        answer: 1,
        explain: "Il faut décaler tous les éléments d'une case vers la droite : taille décalages.",
      },
      {
        q: "Quel est le coût de l'ajout à la fin (tab[taille] = v; taille++;) ?",
        options: ["Θ(1)", "Θ(taille)", "Θ(taille − i)", "Θ(log taille)"],
        answer: 0,
        explain: "Pas besoin de décaler : on écrit directement dans la case taille, opération immédiate.",
      },
      {
        q: "taille = 6. Combien de décalages pour supprimer l'élément d'indice 2 ?",
        options: ["2", "3", "4", "6"],
        answer: 1,
        explain: "On décale les éléments d'indice 3, 4 et 5 vers la gauche : taille − i − 1 = 3 décalages, d'où Θ(taille − i).",
      },
    ],
  },
];

export const ptrLesson = (slug: PtrLessonSlug) => ptrLessons.find((l) => l.slug === slug)!;

/** Slide 12. */
export const pointerVsReference: [string, string, string][] = [
  ["Contenu", "Contient l'adresse d'une variable", "Alias : pas une variable à part, juste un autre nom pour une variable existante"],
  ["Accès à la valeur", "*p", "r directement"],
  ["Déclaration", "int *p = &x;", "int &r = x;"],
  ["Peut être nul", "Oui (p = nullptr;)", "Non, une référence doit toujours être liée à une variable"],
  ["Peut changer de cible", "Oui (p = &y;)", "Non, r reste toujours lié à la même variable"],
  ["Besoin de l'opérateur *", "Oui, pour accéder à la valeur", "Non, on utilise r directement"],
  ["Allocation mémoire", "Le pointeur est une variable indépendante", "Pas de nouvelle case mémoire, partage la même que la variable originale"],
  ["Modification de la valeur originale", "*p = 20;", "r = 20;"],
];

/** Slide 16: the four meanings of & and *. */
export const symbolMeanings = ["référence sur…", "pointeur sur…", "adresse de…", "valeur pointée par…"] as const;

export type SymbolItem = {
  /** Code before / the symbol / code after: the symbol is highlighted. */
  code: [string, string, string];
  answer: number; // index in symbolMeanings
  explain: string;
};

export const symbolItems: SymbolItem[] = [
  { code: ["int ", "&", "ra = a;"], answer: 0, explain: "& dans une déclaration (après un type) : ra est une référence sur a, un alias de a." },
  { code: ["int ", "*", "pa;"], answer: 1, explain: "* dans une déclaration : pa est un pointeur sur un entier." },
  { code: ["pa = ", "&", "a;"], answer: 2, explain: "& devant une variable déjà déclarée : &a est l'adresse de a." },
  { code: ["cout << ", "*", "pa << endl;"], answer: 3, explain: "* devant un pointeur déjà déclaré : *pa est la valeur pointée par pa." },
  { code: ["void swap(int ", "&", "a, int &b)"], answer: 0, explain: "Dans la liste des paramètres, int &a déclare une référence : a sera un alias de l'argument." },
  { code: ["swap(", "&", "x, &y);"], answer: 2, explain: "Dans l'appel, &x est l'adresse de x : la fonction reçoit des adresses." },
  { code: ["", "*", "a = *b;"], answer: 3, explain: "a est déjà déclaré comme pointeur : *a est la variable pointée par a, ici on y écrit." },
  { code: ["double ", "*", "ptr = nullptr;"], answer: 1, explain: "Déclaration avec un type : ptr est un pointeur sur un double, initialisé à nullptr." },
  { code: ["", "*", "p = 12;"], answer: 3, explain: "p est un pointeur déjà déclaré : *p = 12 écrit 12 dans la variable pointée par p." },
  { code: ["int *", "*", "T;"], answer: 1, explain: "Dans la déclaration int **T, chaque * ajoute « pointeur sur » : T est un pointeur sur un pointeur sur un int." },
];

/** Slide 33. */
export const arrayCostTable: [string, string, string, string][] = [
  ["Accès au premier élément", "Lire tab[0]", "Θ(1)", "Accès direct, instantané."],
  ["Accès à l'élément i", "Lire tab[i]", "Θ(1)", "En mémoire contiguë, on connaît directement l'adresse."],
  ["Accès au dernier élément", "Lire tab[taille − 1]", "Θ(1)", "Même logique, adresse connue immédiatement."],
  ["Insertion / suppression au début", "Ajouter / supprimer à tab[0]", "Θ(taille)", "Il faut décaler tous les éléments vers la droite / gauche."],
  ["Insertion / suppression à la position i", "Par ex. au milieu", "Θ(taille − i) ⊂ O(taille)", "Décalage partiel : on déplace les éléments à partir de i."],
  ["Insertion / suppression à la fin", "Ajouter / supprimer à tab[taille − 1]", "Θ(1)", "Pas besoin de décaler, opération immédiate."],
];

/** Previous / next links between the lessons of the chapter. */
export function ptrNav(slug: PtrLessonSlug) {
  const i = ptrLessons.findIndex((l) => l.slug === slug);
  const prev = i > 0 ? { href: ptrLessons[i - 1].href, label: ptrLessons[i - 1].title } : { href: "/pointeurs", label: "Sommaire du chapitre" };
  const next =
    i < ptrLessons.length - 1 ? { href: ptrLessons[i + 1].href, label: ptrLessons[i + 1].title } : { href: "/tris", label: "Chapitre suivant : les tris" };
  return { prev, next };
}

export const ptrCrumbs = (slug: PtrLessonSlug) => [{ href: "/pointeurs", label: "Pointeurs & tableaux" }, { label: ptrLesson(slug).title }];
