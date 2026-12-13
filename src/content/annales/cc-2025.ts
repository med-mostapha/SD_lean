import { cc25Ex1Code, cc25Ex1Output } from "@/lib/scenarios/annales/structs";
import type { Annale } from "./types";

const rev = {
  compter: { href: "/complexite/compter", label: "Compter les opérations" },
  bases: { href: "/pointeurs/bases", label: "Adresses, pointeurs, références" },
  listes: { href: "/listes-piles/listes", label: "Les listes chaînées" },
  operations: { href: "/listes-piles/operations", label: "Opérations et axiomes" },
};

export const cc2025: Annale = {
  slug: "cc-2025",
  href: "/annales/cc-2025",
  kind: "devoir",
  title: "Devoir de structures de données et complexité",
  year: "2024-2025",
  duration: 90,
  rules: "Classes : L2 (DWM, RSS, DSI)",
  total: 20,
  chapters: ["pointeurs", "complexite", "listes-piles"],
  summary: "Pointeurs et structures, nombre d'opérations d'une double boucle, et une liste chaînée circulaire triée avec un pointeur sur le milieu.",
  notes: [
    "Les énoncés sont retapés à partir du sujet. Le nom complet de l'étudiante de l'exercice 1 est remplacé par un nom neutre.",
    "Ce devoir n'a pas de corrigé officiel : toutes les solutions sont proposées (non officielles) et vérifiées par des tests.",
  ],
  exercises: [
    {
      id: "ex1",
      title: "Qu'affiche le programme ci-dessous ?",
      points: 5,
      statement: [{ t: "code", code: cc25Ex1Code.join("\n") }],
      questions: [
        {
          id: "ex1",
          label: "",
          prompt: [{ t: "p", text: "Écris exactement les lignes affichées." }],
          hint: "Après `ptrx = ptry;`, vers quelle variable pointe ptrx ? C'est elle que `*ptrx = 12;` modifie.",
          proposed: [
            { t: "out", lines: cc25Ex1Output },
            {
              t: "p",
              text: "Ligne 1 : `*ptrx` et `*ptry` sont les valeurs pointées (5 et 8), puis le matricule et le nom de e (lus par `eptr->` et `(*eptr).`, deux écritures équivalentes). Ensuite `ptrx = ptry` copie l'adresse de y dans ptrx : `*ptrx = 12` modifie donc y, et x garde 5.",
            },
            { t: "note", text: "Le type string est déclaré dans <string> ; ici <iostream> l'inclut, donc le programme compile." },
          ],
          demo: "structs-cc25",
          review: [rev.bases],
        },
      ],
    },
    {
      id: "ex2",
      title: "Calcul de nombre d'opérations",
      points: 5,
      statement: [
        { t: "p", text: "Soit le code suivant :" },
        {
          t: "code",
          code: `for(i = 1 ; I <= n; i++)
    for(j=1; j<=i; j++)
        cout<<"Bonjour la complexité" ;`,
        },
        { t: "note", text: "Le sujet écrit `I <= n` avec un I majuscule : il faut lire `i <= n`." },
      ],
      questions: [
        {
          id: "ex2",
          label: "",
          prompt: [{ t: "p", text: "Calculer en fonction de n, le nombre d'exécutions de l'instruction `cout`." }],
          hint: "C'est la même double boucle que l'exercice 1 du devoir 2023-2024 : pour chaque i, j va de 1 à i.",
          proposed: [
            { t: "code", lang: "pseudo", code: "1 + 2 + … + n = n(n+1)/2" },
            { t: "p", text: "Pour i fixé, la boucle intérieure fait i tours. Au total : n(n+1)/2 exécutions de cout, soit Θ(n²). Par exemple, 15 pour n = 5." },
          ],
          demo: "boucle",
          review: [rev.compter],
        },
      ],
    },
    {
      id: "ex3",
      title: "Implémentation d'une liste chaînée particulière",
      points: 10,
      statement: [
        {
          t: "p",
          text: "On considère une liste chaînée stockant des entiers. Chaque élément doit pointer sur 2 éléments : son suivant et son précédent. Le premier élément est considéré comme le suivant du dernier et le dernier est le précédent du premier.",
        },
        {
          t: "p",
          text: "En plus de garder un pointeur sur la tête de la liste, on doit également garder un pointeur sur l'élément au milieu. Une information permettant à tout moment de savoir si le nombre d'éléments est pair ou non doit être stockée. On doit également maintenir la liste triée selon l'ordre croissant (voir figure ci-dessous).",
        },
        { t: "figure", id: "cc25-liste" },
        {
          t: "note",
          text: "Conventions de la solution proposée, déduites de la figure (5 éléments, parité = 0, Mil sur 10) : parité vaut 1 si le nombre d'éléments est pair, 0 sinon ; Mil est l'élément de rang (n−1)/2 en partant de 0 (pour n pair, le premier des deux du milieu).",
        },
      ],
      questions: [
        {
          id: "ex3-1",
          label: "1",
          prompt: [{ t: "p", text: "Écrire la représentation de cette structure en mémoire (indication : utilise 2 structures)." }],
          hint: "Une structure pour un élément (val, suiv, prec) et une structure pour la liste (tête, Mil, parité).",
          proposed: [
            {
              t: "code",
              code: `struct Noeud {
    int val;
    Noeud *suiv;    // élément suivant (le suivant du dernier est le premier)
    Noeud *prec;    // élément précédent (le précédent du premier est le dernier)
};
struct Liste {
    Noeud *tete;    // premier élément (le plus petit)
    Noeud *mil;     // élément du milieu : rang (n-1)/2 en partant de 0
    int parite;     // 1 si le nombre d'éléments est pair, 0 sinon
};
// liste vide : tete = mil = NULL, parite = 1 (0 élément, nombre pair)`,
            },
          ],
          demo: "circulaire",
          review: [rev.listes],
        },
        {
          id: "ex3-2",
          label: "2",
          prompt: [
            {
              t: "p",
              text: "Écrire une fonction C++ qui prend en paramètres une liste L, un entier e et retourne la liste résultat de l'ajout de e à L. L'insertion doit veiller à ce que la liste reste triée, les pointeurs pointent aux bons endroits, et milieu et parité sont actualisés.",
            },
          ],
          hint: "Pour Mil, pas besoin de compter : regarde la parité avant l'ajout et si e est placé avant ou après Mil. n impair → n+1 pair : le rang du milieu ne change pas ; n pair → n+1 impair : il augmente de 1.",
          proposed: [
            {
              t: "code",
              code: `Liste ajouter(Liste L, int e) {
    Noeud *Q = new Noeud;
    Q->val = e;
    if (L.tete == NULL) {                     // liste vide
        Q->suiv = Q->prec = Q;
        L.tete = L.mil = Q;
        L.parite = 0;
        return L;
    }
    Noeud *p;                                 // Q sera placé après p
    if (e < L.tete->val) p = L.tete->prec;    // avant la tête = après le dernier
    else {
        p = L.tete;
        while (p->suiv != L.tete && p->suiv->val <= e)
            p = p->suiv;
    }
    Q->prec = p;
    Q->suiv = p->suiv;
    p->suiv->prec = Q;
    p->suiv = Q;
    if (e < L.tete->val) L.tete = Q;
    bool avantMil = e < L.mil->val;           // Q est-il placé avant Mil ?
    if (L.parite == 0) {                      // n impair -> n+1 pair : même rang
        if (avantMil) L.mil = L.mil->prec;
    } else {                                  // n pair -> n+1 impair : rang + 1
        if (!avantMil) L.mil = L.mil->suiv;
    }
    L.parite = 1 - L.parite;
    return L;
}`,
            },
          ],
          demo: "circulaire",
          review: [rev.listes],
        },
        {
          id: "ex3-3",
          label: "3",
          prompt: [{ t: "p", text: "Écrire une fonction C++ permettant de supprimer un élément à la position i." }],
          hint: "En avançant jusqu'à la position i, note si tu passes par Mil : c'est ce qui dit s'il faut déplacer Mil.",
          proposed: [
            {
              t: "code",
              code: `Liste supprimer(Liste L, int i) {             // i = 1 : la tête
    if (L.tete == NULL) return L;              // liste vide
    Noeud *p = L.tete;
    bool apresMil = (p == L.mil);              // Mil est-il au rang <= celui de p ?
    for (int k = 1; k < i; k++) {
        p = p->suiv;
        if (p == L.tete) return L;             // la position i n'existe pas
        if (p == L.mil) apresMil = true;
    }
    if (p->suiv == p) {                        // un seul élément
        delete p;
        L.tete = L.mil = NULL;
        L.parite = 1;
        return L;
    }
    if (L.parite == 0) {                       // n impair -> n-1 pair : rang - 1
        if (apresMil) L.mil = L.mil->prec;
    } else {                                   // n pair -> n-1 impair : même rang
        if (!apresMil || p == L.mil) L.mil = L.mil->suiv;
    }
    p->prec->suiv = p->suiv;
    p->suiv->prec = p->prec;
    if (p == L.tete) L.tete = p->suiv;
    delete p;
    L.parite = 1 - L.parite;
    return L;
}`,
            },
          ],
          demo: "circulaire",
          review: [rev.listes],
        },
        {
          id: "ex3-4",
          label: "4",
          prompt: [{ t: "p", text: "Écrire une fonction permettant de compter le nombre d'éléments de la liste en parcourant seulement sa moitié." }],
          hint: "Compte les pas de la tête jusqu'à Mil : c'est le rang k de Mil. Puis utilise la parité.",
          proposed: [
            {
              t: "code",
              code: `int compter(Liste L) {
    if (L.tete == NULL) return 0;
    int k = 0;                                 // rang de Mil
    for (Noeud *p = L.tete; p != L.mil; p = p->suiv)
        k++;
    // Mil est au rang k = (n-1)/2 : n = 2k+1 si n est impair, 2k+2 s'il est pair
    if (L.parite == 1) return 2 * k + 2;
    return 2 * k + 1;
}`,
            },
            { t: "p", text: "Sur la figure : de 6 à 10 il y a k = 2 pas, parité = 0, donc n = 2 × 2 + 1 = 5." },
          ],
          demo: "circulaire",
          review: [rev.listes],
        },
      ],
    },
  ],
};
