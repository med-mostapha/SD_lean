import type { Question } from "@/lib/algorithms/types";

/**
 * "Qu'affiche ce programme ?" exercises: variables (int, struct, pointer) drawn as boxes,
 * one frame per instruction. Addresses are chosen for the example.
 */

export type SField = { k: string; v: string };

export type SVar = {
  name: string;
  addr: number;
  type: string;
  /** struct: its fields; int: one field named "". */
  fields: SField[];
  /** Pointer: name of the variable it points to (null = NULL, undefined = not a pointer). */
  target?: string | null;
};

export type StructFrame = {
  vars: SVar[];
  /** Fields written by this step: "e1.prenom", "x" (int), "ptrx" (pointer). */
  changed: string[];
  /** Fields read by this step. */
  read: string[];
  line: number | null;
  message: string;
  expr?: { text: string; value: string };
  output: string[];
  question?: Question;
};

export type StructScenario = { frames: StructFrame[]; code: string[] };

class Mem {
  vars: SVar[] = [];
  output: string[] = [];
  frames: StructFrame[] = [];
  get(name: string) {
    return this.vars.find((v) => v.name === name)!;
  }
  field(name: string, k: string) {
    return this.get(name).fields.find((f) => f.k === k)!;
  }
  add(v: SVar) {
    this.vars.push(v);
  }
  step(line: number | null, message: string, extra: Partial<Omit<StructFrame, "vars" | "line" | "message" | "output">> = {}) {
    this.frames.push({
      vars: this.vars.map((v) => ({ ...v, fields: v.fields.map((f) => ({ ...f })) })),
      changed: extra.changed ?? [],
      read: extra.read ?? [],
      line,
      message,
      expr: extra.expr,
      output: [...this.output],
      question: extra.question,
    });
  }
}

const etu = (name: string, addr: number, vals: [number, string, string, number, number]): SVar => ({
  name,
  addr,
  type: "etudiant",
  fields: [
    { k: "matricule", v: String(vals[0]) },
    { k: "nom", v: `"${vals[1]}"` },
    { k: "prenom", v: `"${vals[2]}"` },
    { k: "genre", v: String(vals[3]) },
    { k: "niv", v: String(vals[4]) },
  ],
});

/* ------------------------------------------------------------------ */
/* CC 2023-2024, exercice 2                                             */
/* ------------------------------------------------------------------ */

export const cc24Ex2Code = [
  "#include <iostream>",
  "using namespace std;",
  "typedef  struct etudiant etudiant;",
  "struct etudiant{",
  "    int matricule;",
  "    char * nom;",
  "    char * prenom;",
  "    int genre;",
  "    int niv;",
  "};",
  "int main() {",
  '    etudiant e1 = {22001, "Ahmed", "Fatma", 0,2};',
  '    etudiant e2 = {21001, "Cheikh", "Ahmed", 1,2};',
  "    etudiant * ptre1 = &e1; etudiant * ptre2 = &e2;",
  "    etudiant e_tab[2]={e1,e2};",
  '    cout<<"["<<e1.matricule<<","<<e1.nom<<","<<e1.prenom<<","<<e1.genre<<","<<e1.niv<<"]\\n";',
  '    ptre1->genre = 1; ptre1->prenom = "Sidi"; ptre2->genre = 0; ptre2->prenom = "Mariem";',
  "    for (int i = 0; i<2; i++){",
  '        cout<<"["<<e_tab[i].nom<<","<<e_tab[i].prenom<<","<<e_tab[i].genre<<"]\\n";',
  "    }",
  '    cout<<"["<<(*ptre1).prenom<<","<<(*ptre2).prenom<<","<<ptre1->prenom<<","<<ptre2->prenom<<"]\\n";',
  "    return 0;",
  "}",
];

/** The lines the program really prints (checked with g++). */
export const cc24Ex2Output = ["[22001,Ahmed,Fatma,0,2]", "[Ahmed,Fatma,0]", "[Cheikh,Ahmed,1]", "[Sidi,Mariem,Sidi,Mariem]"];

const strip = (v: string) => v.replace(/"/g, "");

export function cc24Ex2Scenario(): StructScenario {
  const m = new Mem();
  m.step(10, "Le programme commence. On va suivre chaque variable en mémoire.");
  m.add(etu("e1", 1000, [22001, "Ahmed", "Fatma", 0, 2]));
  m.step(11, "e1 est une structure etudiant : ses 5 champs sont rangés côte à côte.", { changed: ["e1"] });
  m.add(etu("e2", 1100, [21001, "Cheikh", "Ahmed", 1, 2]));
  m.step(12, "e2 est une deuxième structure.", { changed: ["e2"] });
  m.add({ name: "ptre1", addr: 1300, type: "etudiant *", fields: [{ k: "", v: "1000" }], target: "e1" });
  m.add({ name: "ptre2", addr: 1308, type: "etudiant *", fields: [{ k: "", v: "1100" }], target: "e2" });
  m.step(13, "ptre1 contient l'adresse de e1, ptre2 celle de e2 : ils pointent sur les structures elles-mêmes.", { changed: ["ptre1", "ptre2"] });
  m.add({ ...etu("e_tab[0]", 1200, [22001, "Ahmed", "Fatma", 0, 2]) });
  m.add({ ...etu("e_tab[1]", 1232, [21001, "Cheikh", "Ahmed", 1, 2]) });
  m.step(
    14,
    "e_tab[2] = {e1, e2} : le tableau reçoit une COPIE de e1 et une COPIE de e2. Ce sont de nouvelles cases, indépendantes de e1 et e2.",
    { changed: ["e_tab[0]", "e_tab[1]"] },
  );
  m.output.push(cc24Ex2Output[0]);
  m.step(15, "Affichage de tous les champs de e1.", {
    read: ["e1.matricule", "e1.nom", "e1.prenom", "e1.genre", "e1.niv"],
    expr: { text: "ligne 1", value: cc24Ex2Output[0] },
  });

  m.field("e1", "genre").v = "1";
  m.step(16, "ptre1->genre = 1 : on modifie e1 (la case pointée par ptre1), pas sa copie e_tab[0].", { changed: ["e1.genre"], expr: { text: "ptre1->genre = 1", value: "e1.genre = 1" } });
  m.field("e1", "prenom").v = '"Sidi"';
  m.step(16, 'ptre1->prenom = "Sidi" : e1.prenom pointe maintenant vers la chaîne "Sidi".', { changed: ["e1.prenom"], expr: { text: 'ptre1->prenom = "Sidi"', value: 'e1.prenom = "Sidi"' } });
  m.field("e2", "genre").v = "0";
  m.step(16, "ptre2->genre = 0 : on modifie e2.", { changed: ["e2.genre"], expr: { text: "ptre2->genre = 0", value: "e2.genre = 0" } });
  m.field("e2", "prenom").v = '"Mariem"';
  m.step(16, 'ptre2->prenom = "Mariem" : on modifie e2. Les copies dans e_tab n\'ont pas bougé.', {
    changed: ["e2.prenom"],
    expr: { text: 'ptre2->prenom = "Mariem"', value: 'e2.prenom = "Mariem"' },
  });

  for (let i = 0; i < 2; i++) {
    const v = `e_tab[${i}]`;
    m.step(17, `i = ${i} : on affiche e_tab[${i}], la copie faite avant les modifications.`, {
      read: [`${v}.nom`, `${v}.prenom`, `${v}.genre`],
      question:
        i === 0
          ? {
              prompt: "Que va afficher cette ligne pour e_tab[0] ?",
              options: ["[Ahmed,Sidi,1]", "[Ahmed,Fatma,0]", "[Sidi,Fatma,1]"],
              answer: 1,
              explain: "e_tab[0] est une copie de e1 faite avant les modifications : prenom vaut encore Fatma et genre 0.",
            }
          : undefined,
    });
    const line = `[${strip(m.field(v, "nom").v)},${strip(m.field(v, "prenom").v)},${m.field(v, "genre").v}]`;
    m.output.push(line);
    m.step(18, `Affichage : ${line}.`, { read: [`${v}.nom`, `${v}.prenom`, `${v}.genre`], expr: { text: `ligne ${i + 2}`, value: line } });
  }

  m.step(20, "Dernière ligne : (*ptre1).prenom et ptre1->prenom désignent le même champ, e1.prenom ; idem pour ptre2.", {
    read: ["e1.prenom", "e2.prenom"],
    question: {
      prompt: "Que va afficher la dernière ligne ?",
      options: ["[Fatma,Ahmed,Fatma,Ahmed]", "[Sidi,Mariem,Sidi,Mariem]", "[Sidi,Mariem,Fatma,Ahmed]"],
      answer: 1,
      explain: "(*p).champ et p->champ sont deux écritures de la même chose : les prénoms modifiés de e1 et e2.",
    },
  });
  m.output.push(cc24Ex2Output[3]);
  m.step(20, `Affichage : ${cc24Ex2Output[3]}.`, { read: ["e1.prenom", "e2.prenom"], expr: { text: "ligne 4", value: cc24Ex2Output[3] } });
  m.step(21, "Fin. À retenir : e_tab contient des copies ; modifier e1 par un pointeur ne change pas e_tab[0].");
  return { frames: m.frames, code: cc24Ex2Code };
}

/* ------------------------------------------------------------------ */
/* CC 2024-2025, exercice 1                                             */
/* ------------------------------------------------------------------ */

/** Neutral name used instead of the student name of the original paper. */
export const CC25_NOM = "Aicha Ahmed";

export const cc25Ex1Code = [
  "#include <iostream>",
  "#include <cstring>",
  "using namespace std;",
  "int main() {",
  "    struct etudiant{",
  "        int matricule;",
  "        string nom;",
  "    };",
  "    int x = 5, y = 8;",
  "    int *ptrx = &x;",
  "    int *ptry = &y;",
  `    struct etudiant e = {23500, "${CC25_NOM}"};`,
  "    struct etudiant * eptr = &e;",
  '    cout<<*ptrx<<" "<<*ptry<<" "<<eptr->matricule<<" "<<(*eptr).nom<<endl;',
  "    ptrx = ptry;",
  "    *ptrx = 12;",
  '    cout<<x<<" "<<y<<endl;',
  "    return 0;",
  "}",
];

export const cc25Ex1Output = [`5 8 23500 ${CC25_NOM}`, "5 12"];

export function cc25Ex1Scenario(): StructScenario {
  const m = new Mem();
  const int = (name: string, addr: number, v: number): SVar => ({ name, addr, type: "int", fields: [{ k: "", v: String(v) }] });
  m.step(3, "Le programme commence.");
  m.add(int("x", 1000, 5));
  m.add(int("y", 1004, 8));
  m.step(8, "x = 5 et y = 8.", { changed: ["x", "y"] });
  m.add({ name: "ptrx", addr: 1008, type: "int *", fields: [{ k: "", v: "1000" }], target: "x" });
  m.step(9, "ptrx = &x : ptrx contient l'adresse de x.", { changed: ["ptrx"] });
  m.add({ name: "ptry", addr: 1016, type: "int *", fields: [{ k: "", v: "1004" }], target: "y" });
  m.step(10, "ptry = &y : ptry contient l'adresse de y.", { changed: ["ptry"] });
  m.add({ name: "e", addr: 1024, type: "etudiant", fields: [{ k: "matricule", v: "23500" }, { k: "nom", v: `"${CC25_NOM}"` }] });
  m.step(11, "La structure e est initialisée.", { changed: ["e"] });
  m.add({ name: "eptr", addr: 1064, type: "etudiant *", fields: [{ k: "", v: "1024" }], target: "e" });
  m.step(12, "eptr pointe sur e.", { changed: ["eptr"] });
  m.step(13, "*ptrx lit x, *ptry lit y ; eptr->matricule et (*eptr).nom lisent les champs de e.", {
    read: ["x", "y", "e.matricule", "e.nom"],
    question: {
      prompt: "Que va afficher la première ligne ?",
      options: [`1000 1004 23500 ${CC25_NOM}`, `5 8 23500 ${CC25_NOM}`, `5 8 1024 ${CC25_NOM}`],
      answer: 1,
      explain: "*ptrx est la valeur pointée (x = 5), pas l'adresse.",
    },
  });
  m.output.push(cc25Ex1Output[0]);
  m.step(13, `Affichage : ${cc25Ex1Output[0]}.`, { read: ["x", "y", "e.matricule", "e.nom"] });
  const px = m.get("ptrx");
  px.fields[0].v = "1004";
  px.target = "y";
  m.step(14, "ptrx = ptry : on copie l'adresse. ptrx pointe maintenant sur y, plus sur x.", { changed: ["ptrx"] });
  m.step(15, "*ptrx = 12 : ptrx pointe sur y… quelle variable va changer ?", {
    question: {
      prompt: "*ptrx = 12 modifie quelle variable ?",
      options: ["x", "y", "ptrx"],
      answer: 1,
      explain: "Depuis ptrx = ptry, ptrx contient l'adresse de y.",
    },
  });
  m.get("y").fields[0].v = "12";
  m.step(15, "*ptrx = 12 : la case pointée, y, reçoit 12. x n'a pas changé.", { changed: ["y"] });
  m.output.push(cc25Ex1Output[1]);
  m.step(16, `Affichage : ${cc25Ex1Output[1]}.`, { read: ["x", "y"] });
  m.step(17, "Fin du programme.");
  return { frames: m.frames, code: cc25Ex1Code };
}
