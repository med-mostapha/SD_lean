import { cc24Ex2Code, cc24Ex2Output } from "@/lib/scenarios/annales/structs";
import { ldcFixedCode, ldcOfficialCode } from "@/lib/scenarios/annales/ldc";
import { pileGenreCode } from "@/lib/scenarios/annales/pileGenre";
import type { Annale } from "./types";

const foncCode = `void fonc(int n){
    for(int i=1; i<=n;i++){
        for(int j=1; j<=i;j++){
            cout<<i<<","<<j<<endl;
        }
    }
}`;

const rev = {
  compter: { href: "/complexite/compter", label: "Compter les opérations" },
  bases: { href: "/pointeurs/bases", label: "Adresses, pointeurs, références" },
  listes: { href: "/listes-piles/listes", label: "Les listes chaînées" },
  piles: { href: "/listes-piles/piles", label: "Les piles (LIFO)" },
  implPiles: { href: "/listes-piles/implementation", label: "Implémentation des piles" },
};

export const cc2024: Annale = {
  slug: "cc-2024",
  href: "/annales/cc-2024",
  kind: "devoir",
  title: "Devoir de structures de données et complexité",
  year: "2023-2024",
  duration: 90,
  rules: "Documents non autorisés",
  total: 20,
  chapters: ["complexite", "pointeurs", "listes-piles"],
  summary: "Boucles imbriquées, structures et pointeurs, listes chaînées triées, piles d'étudiants et un problème bonus (match de football).",
  notes: [
    "Les énoncés sont retapés à partir du sujet ; le code est identique.",
    "Le corrigé officiel contient deux erreurs (exercice 2 et exercice 3c) : elles sont signalées et corrigées, avec une animation qui le montre.",
  ],
  exercises: [
    {
      id: "ex1",
      title: "Soit la fonction suivante",
      points: 4,
      statement: [{ t: "code", code: foncCode }],
      questions: [
        {
          id: "ex1a",
          label: "a",
          prompt: [{ t: "p", text: "Qu'affiche la fonction avec n=5 ?" }],
          hint: "Pour chaque valeur de i, j prend les valeurs 1, 2, …, i. Écris les lignes pour i = 1, puis i = 2…",
          official: [
            { t: "out", lines: ["1,1", "2,1", "2,2", "3,1", "3,2", "3,3", "4,1", "4,2", "4,3", "4,4", "5,1", "5,2", "5,3", "5,4", "5,5"] },
          ],
          demo: "boucle",
          review: [rev.compter],
        },
        {
          id: "ex1b",
          label: "b",
          prompt: [{ t: "p", text: "Combien de fois, en fonction de n, l'instruction `cout` est exécutée ?" }],
          hint: "Pour i fixé, la boucle sur j fait i tours. Additionne pour i = 1 à n.",
          official: [{ t: "code", lang: "pseudo", code: "∑ i (pour i = 1 à n) = n(n+1)/2" }],
          proposed: [
            { t: "p", text: "Pour i = 1 la boucle intérieure fait 1 tour, pour i = 2 elle en fait 2, …, pour i = n elle en fait n :" },
            { t: "code", lang: "pseudo", code: "1 + 2 + … + n = n(n+1)/2" },
            { t: "p", text: "Pour n = 5 : 5 × 6 / 2 = 15 lignes, ce que confirme la question a. La complexité est Θ(n²)." },
            { t: "note", text: "Ne pas confondre avec le tri par sélection : là, j va de i+1 à n-1 et on obtient n(n-1)/2 (la diagonale j = i n'est pas comptée)." },
          ],
          review: [rev.compter],
        },
      ],
    },
    {
      id: "ex2",
      title: "Qu'affiche le code suivant ?",
      points: 4,
      statement: [{ t: "code", code: cc24Ex2Code.join("\n") }],
      questions: [
        {
          id: "ex2",
          label: "",
          prompt: [{ t: "p", text: "Écris exactement les lignes affichées par le programme." }],
          hint: "Attention à la ligne `etudiant e_tab[2]={e1,e2};` : le tableau reçoit des copies. Que se passe-t-il pour e_tab quand on modifie e1 par ptre1 ?",
          official: [{ t: "out", lines: ["[22001, Ahmed, Fatma, 0, 2]", "[Ahmed, Sidi, 1]", "[Cheikh, Mariem, 0]", "[Sidi, Mariem, Sidi, Mariem]"] }],
          fixed: {
            why: "Les lignes 2 et 3 du corrigé officiel sont fausses. `e_tab[2]={e1,e2}` copie e1 et e2 dans le tableau avant les modifications. Ensuite, `ptre1` et `ptre2` modifient e1 et e2, pas les copies : e_tab[0] contient toujours Fatma / 0 et e_tab[1] Ahmed / 1. Le programme compilé avec g++ affiche bien les lignes ci-dessous (sans espaces, car le code n'en met pas).",
            solution: [{ t: "out", lines: cc24Ex2Output }],
          },
          demo: "structs-cc24",
          review: [rev.bases],
        },
      ],
    },
    {
      id: "ex3",
      title: "Listes chaînées (LC)",
      points: 5,
      statement: [],
      questions: [
        {
          id: "ex3a",
          label: "a",
          prompt: [{ t: "p", text: "Rappeler la structure de données pour représenter une liste chaînée dont les éléments sont des entiers." }],
          hint: "Un nœud contient une valeur et un pointeur vers le nœud suivant ; la liste est un pointeur vers le premier nœud.",
          official: [
            {
              t: "code",
              code: `struct place{
    int val;
    struct place * suiv; // suivant
    struct place * prec; // précédent
};
typedef struct place Place;
typedef Place * LDC; // le type liste doublement chaînée`,
            },
            { t: "note", text: "Le corrigé choisit une liste doublement chaînée (LDC), ce qui facilite la question c." },
          ],
          proposed: [
            { t: "p", text: "La structure du cours (liste simplement chaînée) est aussi une bonne réponse :" },
            {
              t: "code",
              code: `typedef struct Place Place;
struct Place
{
    int val;
    struct Place *suiv;
};
typedef Place* Liste;`,
            },
          ],
          review: [rev.listes],
        },
        {
          id: "ex3b",
          label: "b",
          prompt: [{ t: "p", text: "Écrire une fonction C++ ou un pseudocode qui calcule la somme des éléments d'une LC." }],
          hint: "Parcours depuis la tête avec un pointeur temp, jusqu'à NULL, en ajoutant temp->val.",
          official: [
            {
              t: "code",
              code: `int Somme( LDC l){
    LDC temp=l ; int s=0
    while(temp != NULL){
        s = s + temp->val ;
        temp = temp->suiv;
    }
    return s;
}`,
            },
            { t: "note", text: "Il manque un point-virgule après `int s=0`. Le principe est le parcours du cours : Θ(n)." },
          ],
          review: [rev.listes],
        },
        {
          id: "ex3c",
          label: "c",
          prompt: [
            {
              t: "p",
              text: "Supposons que nous voulons garder les éléments triés selon l'ordre croissant. Écrire une fonction C++ ou un pseudocode qui permet d'ajouter un élément à sa bonne position dans une LC déjà triée.",
            },
          ],
          hint: "Distingue 4 cas : liste vide, insertion en tête (L change !), au milieu, à la fin. Dans une liste doublement chaînée, 4 liens changent : Q->suiv, Q->prec, le suiv de l'élément d'avant, le prec de l'élément d'après.",
          official: [{ t: "code", code: ldcOfficialCode.join("\n") }],
          fixed: {
            why: "Le corrigé officiel a trois problèmes. 1) L est passé par valeur : dans le cas de la liste vide, L = Q ne change que la copie locale, l'appelant garde NULL. 2) Pour une insertion avant temp, il manque `temp->prec->suiv = Q` : l'élément d'avant pointe toujours vers temp, et un parcours avec suiv saute Q. 3) Pour une insertion en tête, L n'est jamais mis à jour. Seule l'insertion à la fin fonctionne. La version ci-dessous passe L par référence (LDC &L) et règle les 4 liens. Compare les deux avec l'animation.",
            solution: [{ t: "code", code: ldcFixedCode.join("\n") }],
          },
          demo: "ldc",
          review: [rev.listes],
        },
      ],
    },
    {
      id: "ex4",
      title: "Pile d'étudiants",
      points: 5,
      statement: [{ t: "p", text: "En considérant la structure etudiant dans l'exercice 2, on souhaite manipuler une Pile dont les éléments sont des étudiants." }],
      questions: [
        {
          id: "ex4a",
          label: "a",
          prompt: [
            {
              t: "p",
              text: "Rappeler la structure des piles vue en cours (on considère que ses éléments sont de type etudiant et non pas des entiers), en rappelant la différence théorique avec la structure file.",
            },
          ],
          hint: "Reprends la Place [val | prec] du cours en changeant le type de val.",
          official: [{ t: "p", text: "Voir cours en remplaçant élément par étudiant." }],
          proposed: [
            {
              t: "code",
              code: `typedef struct Place Place;
struct Place
{
    etudiant val;
    Place *prec;
};
typedef Place* Pile;`,
            },
            {
              t: "p",
              text: "Différence : une pile est LIFO (Last In, First Out) : on ajoute et on retire au même bout, le sommet. Une file est FIFO (First In, First Out) : on ajoute à la fin (enfiler) et on retire au début (défiler), comme une file d'attente.",
            },
          ],
          review: [rev.implPiles],
        },
        {
          id: "ex4b",
          label: "b",
          prompt: [
            {
              t: "p",
              text: "Écrire un algorithme qui prend comme paramètres deux piles : p1 supposée remplie d'étudiants et p2 supposée vide. L'algorithme met les garçons (genre = 1) dans la pile p2 selon leur ordre dans p1 et laisse les filles dans p1 sans modifier leur ordre dans p1.",
            },
          ],
          hint: "On ne peut prendre que le sommet. Si on dépile p1 directement dans p2, l'ordre est inversé. Utilise une pile auxiliaire p3 pour renverser p1 d'abord.",
          official: [
            { t: "code", lang: "pseudo", code: pileGenreCode.join("\n") },
            {
              t: "note",
              text: "Le corrigé donne aussi une version avec des files (Tri_par_Genre, F1, F2) : avec une file, on lit les éléments dans l'ordre d'arrivée, donc pas besoin de renverser.",
            },
            {
              t: "code",
              lang: "pseudo",
              code: `Algorithme : Tri_par_Genre (File : F1, F2)
Entrées : F1
Sortie : F1, F2
Début
    F3 ← FileVide()
    Tantque (F1 ≠ NULL) Faire
        e ← premier(F1)
        Si (e.genre = 1) Alors
            Enfiler(F2, e)
        Sinon
            Enfiler(F3,e)
        FinSi
        Defiler(F1)
    FinTanque
    Tantque (F3 ≠ NULL) Faire
        Enfiler(F1, ppremier(F3))
        Defiler(F3)
    FinTantque
FIN`,
            },
          ],
          demo: "pile-genre",
          review: [rev.piles, rev.implPiles],
        },
      ],
    },
    {
      id: "ex5",
      title: "Problème du match de football",
      points: 5,
      bonus: true,
      statement: [
        {
          t: "p",
          text: "Afin de mettre en place une application permettant de jouer au football entre deux équipes, on va voir comment un match de football peut être traité en utilisant les techniques d'algorithmique vues en cours. En effet, les règles suivantes représentent une première modélisation simplifiée de ce problème :",
        },
        {
          t: "list",
          ordered: true,
          items: [
            "Un joueur est une structure qui contient les informations nécessaires (son numéro, son équipe (0 ou 1), sa distance de son gardien (un entier positif), sa position (G : gardien, M : milieu, D : défenseur, A : attaquant). Pour simplifier, on suppose qu'entre chaque deux positions du tableau, il y a 5 mètres de distance).",
            "La répartition des joueurs en stade est représentée par un tableau de listes chaînées comme suit :",
          ],
        },
        { t: "figure", id: "cc24-terrain" },
        {
          t: "list",
          ordered: true,
          start: 3,
          items: [
            "Le match est une structure qui contient les informations suivantes : le tableau de listes chaînées de joueurs, le joueur qui a le ballon, le joueur qui le lui a passé, le score, le temps restant. Le tableau ci-dessous avec le tableau de joueurs ci-dessus représente un exemple d'un match en cours :",
          ],
        },
        {
          t: "table",
          head: ["Joueur en possession du ballon", "Joueur qui avait le ballon", "ButEquipe1", "ButEquipe2", "Temps restant (0 à 90)"],
          rows: [["Structure qui contient les informations du joueur en possession du ballon", "Par exemple le premier dans la liste à la position i (numéro 10 de l'équipe 0)", "1", "0", "5"]],
        },
        {
          t: "note",
          text: "Le corrigé officiel précise : « Cet exercice est partiellement subsidiaire (3 points en plus des 20 points du contrôle). Ces deux premières questions sont directement inspirées des structures vues en cours en les appliquant aux informations explicitées dans les tableaux de son énoncé. » Il ne donne pas de solution : celles ci-dessous sont proposées.",
        },
        {
          t: "note",
          text: "Hypothèses de la solution proposée : 22 cases espacées de 5 m (105 m d'un gardien à l'autre). L'équipe 1 défend la case 1, l'équipe 0 la case 22 (comme sur la figure). Case d'un joueur : distance/5 + 1 pour l'équipe 1, 22 − distance/5 pour l'équipe 0 (exemples du sujet : distance 5 → case 2 ; la case i de la figure est la case 19). Un déplacement de k cases éloigne le joueur de son gardien de 5k mètres. Les gardiens ne comptent pas parmi « tous les joueurs de l'autre équipe » (sinon personne ne serait jamais hors-jeu).",
        },
      ],
      questions: [
        {
          id: "ex5a",
          label: "a",
          prompt: [{ t: "p", text: "Écrire la structure représentant un joueur." }],
          proposed: [
            {
              t: "code",
              code: `struct Joueur {
    int numero;
    int equipe;      // 0 ou 1
    int distance;    // distance de son gardien, en mètres
    char position;   // 'G', 'D', 'M' ou 'A'
};`,
            },
          ],
        },
        {
          id: "ex5b",
          label: "b",
          prompt: [{ t: "p", text: "Écrire la structure représentant le match en instant t (tableaux de joueurs, les autres informations sur le match)." }],
          hint: "Chaque case du tableau est une liste chaînée : il faut une structure de nœud qui contient un Joueur et un pointeur suiv.",
          proposed: [
            {
              t: "code",
              code: `struct Noeud {               // un élément d'une liste du tableau
    Joueur j;
    Noeud *suiv;
};
struct Match {
    Noeud *terrain[22];       // tableau de listes chaînées (cases 1 à 22)
    Joueur *ballon;           // joueur en possession du ballon
    Joueur *passeur;          // joueur qui avait le ballon
    int butEquipe1;           // buts de l'équipe 0
    int butEquipe2;           // buts de l'équipe 1
    int tempsRestant;         // 0 à 90
};`,
            },
          ],
          review: [rev.listes],
        },
        {
          id: "ex5c",
          label: "c",
          prompt: [
            {
              t: "p",
              text: "On considère l'algorithme SeDeplacer(match m, joueur j, int nombreDeCaseDedecalage). Par exemple SeDeplacer(m, (3, 'D', 1, 5), 3) veut dire que le joueur numéro 3 qui est dans la liste à la position 2 (distance = 5 et équipe = 1) va se déplacer à la position 5 dans le tableau. Le déplacement peut être négatif. Écrire cet algorithme en modifiant la position et la distance du joueur de son gardien. Notez que le gardien ne se déplace pas. Indicateurs : il faut trouver la case où se trouve le joueur à partir de sa distance de son gardien, ensuite, il faut le trouver dans la liste chaînée correspondante, puis, il faut l'enlever de cette liste et le mettre dans sa nouvelle position avec les modifications sur la distance.",
            },
          ],
          hint: "Trois étapes : calculer la case avec la distance, retirer le nœud de sa liste (garder le nœud d'avant), l'ajouter en tête de la liste de sa nouvelle case.",
          proposed: [
            {
              t: "code",
              code: `int caseDe(Joueur j) {                     // numéro de case, de 1 à 22
    if (j.equipe == 1) return j.distance / 5 + 1;
    else return 22 - j.distance / 5;
}

void SeDeplacer(Match &m, Joueur j, int k) {
    if (j.position == 'G') return;             // le gardien ne se déplace pas
    int c = caseDe(j) - 1;                     // indice dans le tableau
    // 1. trouver le joueur dans la liste de sa case et l'enlever
    Noeud *p = m.terrain[c], *avant = NULL;
    while (p != NULL && !(p->j.numero == j.numero && p->j.equipe == j.equipe)) {
        avant = p;
        p = p->suiv;
    }
    if (p == NULL) return;                     // joueur introuvable
    if (avant == NULL) m.terrain[c] = p->suiv;
    else avant->suiv = p->suiv;
    // 2. nouvelle distance (k cases = 5k mètres), sans sortir du terrain
    int d = p->j.distance + 5 * k;
    if (d < 5) d = 5;
    if (d > 100) d = 100;
    p->j.distance = d;
    // 3. insertion en tête de la liste de la nouvelle case
    int nc = caseDe(p->j) - 1;
    p->suiv = m.terrain[nc];
    m.terrain[nc] = p;
}`,
            },
            { t: "p", text: "Exemple du sujet : joueur 3, équipe 1, distance 5 → case 2. Avec k = 3 : distance 20 → case 20/5 + 1 = 5." },
          ],
          review: [rev.listes],
        },
        {
          id: "ex5d",
          label: "d",
          prompt: [
            {
              t: "p",
              text: "Situation hors-jeu : cette situation est signalée lorsque le joueur qui a le ballon l'a reçu de l'un de ses co-équipiers et qu'il est plus proche ou de même distance du gardien de l'adversaire que tous les joueurs de l'autre équipe. Écrire un algorithme horsjeu(match m) qui vérifie si la situation d'hors-jeu doit être signalée.",
            },
          ],
          hint: "La distance du porteur au gardien adverse vaut 105 − sa distance. Celle d'un adversaire à son propre gardien est sa distance. Parcours les 22 listes.",
          proposed: [
            {
              t: "code",
              code: `bool horsjeu(Match m) {
    Joueur *b = m.ballon;
    if (m.passeur == NULL || m.passeur->equipe != b->equipe)
        return false;                          // pas reçu d'un coéquipier
    int db = 105 - b->distance;                // distance au gardien adverse
    for (int c = 0; c < 22; c++)
        for (Noeud *p = m.terrain[c]; p != NULL; p = p->suiv)
            if (p->j.equipe != b->equipe && p->j.position != 'G' && p->j.distance < db)
                return false;                  // un adversaire est plus proche de son gardien
    return true;
}`,
            },
          ],
        },
        {
          id: "ex5e",
          label: "e",
          prompt: [
            {
              t: "p",
              text: "SifflerUnbut : un but est marqué lorsque le ballon est avec un joueur qui n'est pas en position d'hors-jeu et qu'il est plus proche du gardien de l'adversaire que tous les joueurs de l'autre équipe. Écrire l'algorithme sifflerUnbut(match m) qui reçoit en paramètres un match, vérifie s'il y a un but à siffler et modifie le score s'il y a un but. Puis, il modifie le joueur qui a le ballon pour être le gardien qui a reçu le but.",
            },
          ],
          proposed: [
            {
              t: "code",
              code: `void sifflerUnbut(Match &m) {
    if (horsjeu(m)) return;
    Joueur *b = m.ballon;
    int db = 105 - b->distance;
    Joueur *gardien = NULL;
    for (int c = 0; c < 22; c++)
        for (Noeud *p = m.terrain[c]; p != NULL; p = p->suiv) {
            if (p->j.equipe == b->equipe) continue;
            if (p->j.position == 'G') gardien = &(p->j);
            else if (p->j.distance <= db) return;   // un adversaire est aussi proche : pas de but
        }
    if (b->equipe == 0) m.butEquipe1++;
    else m.butEquipe2++;
    m.passeur = NULL;
    m.ballon = gardien;                         // le gardien qui a reçu le but
}`,
            },
          ],
        },
      ],
    },
  ],
};
