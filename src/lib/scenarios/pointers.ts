import { Scene, type Scenario } from "./memory";

/** Slide 4: memory cells and the address operator &. */
export function adressesScenario(): Scenario {
  const s = new Scene("adresses", "L'adresse d'une variable", ["int var = 12;", "cout << var << endl;", "cout << &var << endl;"]);
  s.step(null, "La mémoire est un ensemble de cases. Chaque case est repérée par un numéro : son adresse.");
  s.alloc({ id: "var", region: "main", name: "var", addr: 66844, value: "12", type: "int" });
  s.step(0, "On réserve une case pour var et on y range 12. La machine a choisi l'adresse 66844.");
  s.print("12");
  s.step(1, "Écrire var donne la valeur rangée dans la case : 12.", { read: ["var"], expr: { text: "var", value: "12" } });
  s.print("66844");
  s.step(2, "L'opérateur & donne l'adresse de la variable : &var = 66844. (En vrai, cout l'affiche en hexadécimal, par exemple 0x7ffd5c.)", {
    read: ["var"],
    expr: { text: "&var", value: "66844" },
  });
  return s.build();
}

/** Slides 5–9: int *p; int x = 0; p = &x; *p = 5; */
export function pointeurScenario(): Scenario {
  const s = new Scene("pointeur", "Déclarer et utiliser un pointeur", [
    "int *p;",
    "int x = 0;",
    "p = &x;",
    "*p = 5;",
    "cout << x << endl;",
  ]);
  s.step(null, "p sera un pointeur sur un int : une variable qui contient l'adresse d'un int.");
  s.alloc({ id: "p", region: "main", name: "p", addr: 1000, type: "int*" });
  s.step(0, "p est déclaré mais pas initialisé : il contient une adresse indéterminée (?). Utiliser *p maintenant serait un comportement indéfini. Plus sûr : int *p = nullptr;");
  s.alloc({ id: "x", region: "main", name: "x", addr: 1004, value: "0", type: "int" });
  s.step(1, "x est une variable entière qui contient 0, à l'adresse 1004.");
  s.set("p", "1004", "x");
  s.step(2, "&x vaut 1004 : p reçoit l'adresse de x. On dit que p pointe vers x, et x est la variable pointée par p, notée *p.", {
    expr: { text: "&x", value: "1004" },
    question: {
      prompt: "Après l'instruction *p = 5;, que vaut x ?",
      options: ["0", "5", "1004"],
      answer: 1,
      explain: "*p désigne la case dont l'adresse est dans p, c'est-à-dire x. Écrire 5 dans *p, c'est écrire 5 dans x.",
    },
  });
  s.set("x", "5");
  s.step(3, "* est l'opérateur de déréférencement : aller à l'adresse contenue dans p (1004) et y écrire 5. x devient 5 sans qu'on écrive son nom !", {
    read: ["p"],
  });
  s.print("5");
  s.step(4, "Comme *p = 5 a modifié x, l'affichage est 5.", { read: ["x"], expr: { text: "x", value: "5" } });
  return s.build();
}

/** Slide 11: references are aliases. */
export function referenceScenario(): Scenario {
  const s = new Scene("reference", "Une référence est un autre nom", [
    "int n = 10;",
    "int &r = n;",
    "r = 20;",
    "cout << n << endl;",
    "int m = 5;",
    "r = m;",
  ]);
  s.alloc({ id: "n", region: "main", name: "n", addr: 1000, value: "10", type: "int" });
  s.step(0, "n est une variable entière qui vaut 10.");
  s.alias("n", "r");
  s.step(1, "r est une référence sur n : un alias. Aucune nouvelle case n'est créée, r et n ont la même adresse (1000).");
  s.set("n", "20");
  s.step(2, "r = 20 écrit dans la case partagée : n vaut maintenant 20.");
  s.print("20");
  s.step(3, "On affiche n : 20.", { read: ["n"] });
  s.alloc({ id: "m", region: "main", name: "m", addr: 1004, value: "5", type: "int" });
  s.step(4, "Une nouvelle variable m = 5.", {
    question: {
      prompt: "Que fait r = m; ?",
      options: ["r devient un alias de m", "n prend la valeur 5", "Erreur de compilation"],
      answer: 1,
      explain: "Une référence ne peut être liée qu'une fois, à la déclaration. Toute autre affectation modifie la variable référencée : n reçoit la valeur de m.",
    },
  });
  s.set("n", "5");
  s.step(5, "r reste lié à n pour toujours : r = m copie la valeur de m dans n. n vaut 5.", { read: ["m"] });
  return s.build();
}

const swapMain = (s: Scene) => {
  s.alloc({ id: "x", region: "main", name: "x", addr: 1000, value: "3", type: "int" });
  s.alloc({ id: "y", region: "main", name: "y", addr: 1004, value: "7", type: "int" });
  s.step(7, "Dans main : x = 3 et y = 7. On veut les échanger avec une fonction swap.");
};

const swapQuestion = {
  prompt: "Qu'affichera le programme à la fin ?",
  options: ["3 7", "7 3"],
};

/** Slide 13: swap by value does not work. */
export function swapValeurScenario(): Scenario {
  const s = new Scene("swap-valeur", "Par valeur", [
    "void swap(int a, int b) {",
    "    int aux;",
    "    aux = a;",
    "    a = b;",
    "    b = aux;",
    "}",
    "",
    "int x = 3, y = 7;",
    "swap(x, y);",
    'cout << x << " " << y;',
  ]);
  swapMain(s);
  const F = "swap(int a, int b)";
  s.alloc({ id: "a", region: F, name: "a", addr: 2000, value: "3", type: "int" });
  s.alloc({ id: "b", region: F, name: "b", addr: 2004, value: "7", type: "int" });
  s.step(8, "Passage par valeur : la fonction reçoit des COPIES. a et b sont de nouvelles cases qui contiennent 3 et 7.", {
    question: { ...swapQuestion, answer: 0, explain: "swap échange les copies a et b. x et y ne sont jamais touchés : on affiche 3 7." },
  });
  s.alloc({ id: "aux", region: F, name: "aux", addr: 2008, type: "int" });
  s.step(1, "aux est une variable auxiliaire pour ne pas perdre la valeur de a pendant l'échange.");
  s.set("aux", "3");
  s.step(2, "aux = a : aux vaut 3.", { read: ["a"] });
  s.set("a", "7");
  s.step(3, "a = b : a vaut 7.", { read: ["b"] });
  s.set("b", "3");
  s.step(4, "b = aux : b vaut 3. a et b sont échangés… mais ce sont des copies !", { read: ["aux"] });
  s.remove((c) => c.region === F);
  s.step(5, "Fin de la fonction : les copies a, b et aux disparaissent. x et y n'ont pas changé.");
  s.print("3 7");
  s.step(9, "On affiche 3 7 : la version par valeur ne fonctionne pas.", { read: ["x", "y"] });
  return s.build();
}

/** Slide 14: swap by reference. */
export function swapReferenceScenario(): Scenario {
  const s = new Scene("swap-reference", "Par référence", [
    "void swap(int &a, int &b) {",
    "    int aux;",
    "    aux = a;",
    "    a = b;",
    "    b = aux;",
    "}",
    "",
    "int x = 3, y = 7;",
    "swap(x, y);",
    'cout << x << " " << y;',
  ]);
  swapMain(s);
  const F = "swap(int &a, int &b)";
  s.alias("x", "a").alias("y", "b");
  s.step(8, "Passage par référence : a est un autre nom de x, b un autre nom de y. Aucune copie n'est faite.", {
    question: { ...swapQuestion, answer: 1, explain: "a et b sont des alias de x et y : l'échange modifie directement x et y. On affiche 7 3." },
  });
  s.alloc({ id: "aux", region: F, name: "aux", addr: 2000, type: "int" });
  s.step(1, "Seul aux est une nouvelle variable.");
  s.set("aux", "3");
  s.step(2, "aux = a : on lit la case de x, aux vaut 3.", { read: ["x"] });
  s.set("x", "7");
  s.step(3, "a = b : la case de x (alias a) reçoit 7.", { read: ["y"] });
  s.set("y", "3");
  s.step(4, "b = aux : la case de y (alias b) reçoit 3.", { read: ["aux"] });
  s.remove((c) => c.region === F).unalias("x", "a").unalias("y", "b");
  s.step(5, "Fin de la fonction : les noms a et b disparaissent, mais x et y ont bien été échangés.");
  s.print("7 3");
  s.step(9, "On affiche 7 3. Par référence → on échange directement les variables, simple et sûr.", { read: ["x", "y"] });
  return s.build();
}

/** Slide 15: swap with pointers. */
export function swapPointeurScenario(): Scenario {
  const s = new Scene("swap-pointeur", "Par pointeurs", [
    "void swap(int *a, int *b) {",
    "    int aux;",
    "    aux = *a;",
    "    *a = *b;",
    "    *b = aux;",
    "}",
    "",
    "int x = 3, y = 7;",
    "swap(&x, &y);",
    'cout << x << " " << y;',
  ]);
  swapMain(s);
  const F = "swap(int *a, int *b)";
  s.alloc({ id: "a", region: F, name: "a", addr: 2000, value: "1000", pointsTo: "x", type: "int*" });
  s.alloc({ id: "b", region: F, name: "b", addr: 2004, value: "1004", pointsTo: "y", type: "int*" });
  s.step(8, "On passe les ADRESSES : a reçoit &x = 1000 et b reçoit &y = 1004. a pointe vers x, b pointe vers y.", {
    question: { ...swapQuestion, answer: 1, explain: "Avec *a et *b, la fonction écrit directement dans les cases de x et y : on affiche 7 3." },
  });
  s.alloc({ id: "aux", region: F, name: "aux", addr: 2008, type: "int" });
  s.step(1, "aux est une variable auxiliaire.");
  s.set("aux", "3");
  s.step(2, "aux = *a : on suit la flèche de a et on lit x. aux vaut 3.", { read: ["a", "x"], expr: { text: "*a", value: "3" } });
  s.set("x", "7");
  s.step(3, "*a = *b : on lit la case pointée par b (7) et on l'écrit dans la case pointée par a (x).", { read: ["a", "b"] });
  s.set("y", "3");
  s.step(4, "*b = aux : la case pointée par b (y) reçoit 3.", { read: ["b", "aux"] });
  s.remove((c) => c.region === F);
  s.step(5, "Fin de la fonction : a, b et aux disparaissent, mais x et y ont été modifiés à travers leurs adresses.");
  s.print("7 3");
  s.step(9, "On affiche 7 3. Par pointeur → échange via les adresses, plus flexible mais plus compliqué à écrire.", { read: ["x", "y"] });
  return s.build();
}

/** Slides 19–20: new / delete. */
export function dynamiqueScenario(): Scenario {
  const s = new Scene("dynamique", "new et delete", [
    "int *p;",
    "p = new int;",
    "*p = 12;",
    "delete p;",
    "// *p est maintenant illégal",
    "p = new int;",
  ]);
  const PILE = "Pile (variables statiques)";
  const TAS = "Tas (variables dynamiques)";
  s.alloc({ id: "p", region: PILE, name: "p", addr: 1000, type: "int*" });
  s.step(0, "Pour l'instant, p ne pointe sur rien.");
  s.alloc({ id: "h1", region: TAS, name: "*p", addr: 5000, type: "int" });
  s.set("p", "5000", "h1");
  s.step(1, "new int réserve une case pour un int dans le tas. Son adresse (5000) est décidée par la machine pendant l'exécution, et p la reçoit.");
  s.set("h1", "12");
  s.step(2, "On utilise la variable pointée par p, appelée variable dynamique : *p = 12.", { read: ["p"] });
  s.free("h1");
  s.step(3, "delete p libère la case. Elle n'est PAS libérée automatiquement en sortie de bloc : c'est à nous de le faire.");
  s.step(4, "p contient toujours 5000, mais cette case ne nous appartient plus : c'est un pointeur « pendant ». Écrire *p maintenant est illégal. Bonne habitude : p = nullptr; après delete.");
  s.remove((c) => c.id === "h1");
  s.alloc({ id: "h2", region: TAS, name: "*p", addr: 5008, type: "int" });
  s.set("p", "5008", "h2");
  s.step(5, "Une nouvelle allocation : p pointe vers une nouvelle case, à une nouvelle adresse. *p redevient utilisable.");
  return s.build();
}

/** Slide 21: dynamic array new int[n] / delete [] T. */
export function tableauDynamiqueScenario(): Scenario {
  const s = new Scene("tableau-dynamique", "Tableau dynamique", [
    "int n;",
    "cin >> n;            // l'utilisateur tape 4",
    "int *T = new int[n];",
    "for (int i = 0; i < n; i++)",
    "    T[i] = i * 10;",
    "delete [] T;",
  ]);
  const PILE = "Pile";
  const TAS = "Tas : new int[n]";
  s.alloc({ id: "n", region: PILE, name: "n", addr: 1000, type: "int" });
  s.step(0, "n n'est pas une constante : sa valeur sera connue seulement pendant l'exécution.");
  s.set("n", "4");
  s.step(1, "L'utilisateur tape 4 : n vaut 4.");
  for (let i = 0; i < 4; i++) s.alloc({ id: `t${i}`, region: TAS, name: `T[${i}]`, addr: 5000 + 4 * i, type: "int" });
  s.alloc({ id: "T", region: PILE, name: "T", addr: 1004, value: "5000", pointsTo: "t0", type: "int*" });
  s.step(2, "new int[n] réserve n = 4 cases consécutives dans le tas. T contient l'adresse de la première case : la taille a été décidée à l'exécution.", {
    read: ["n"],
  });
  for (let i = 0; i < 4; i++) {
    s.set(`t${i}`, String(i * 10));
    s.step(4, `T[${i}] = ${i} × 10 = ${i * 10}. T[${i}] est la case à l'adresse 5000 + ${i} × 4 = ${5000 + 4 * i}.`);
  }
  for (let i = 0; i < 4; i++) s.free(`t${i}`);
  s.step(5, "delete [] T libère tout le tableau. Les crochets [] sont obligatoires pour un tableau alloué avec new [].");
  return s.build();
}
