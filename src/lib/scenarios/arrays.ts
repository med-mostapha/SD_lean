import type { Question } from "@/lib/algorithms/types";

/* ------------------------------------------------------------------ */
/* Pointers walking over an array: T, p, p+i, *(p+i), p++            */
/* ------------------------------------------------------------------ */

export type PtrVar = { region: string; name: string; value: string; state?: "new" | "changed" };

export type PtrArrayFrame = {
  name: string;
  values: number[];
  /** Start address d and element size t (bytes). */
  d: number;
  t: number;
  /** index may be values.length ("one past the end"). */
  pointers: { name: string; index: number; ghost?: boolean }[];
  cellState: Partial<Record<number, "read" | "changed">>;
  vars: PtrVar[];
  line: number | null;
  message: string;
  output: string[];
  expr?: { text: string; value: string };
  question?: Question;
};

export type PtrScenario = { id: string; title: string; code: string[]; frames: PtrArrayFrame[] };

class PtrScene {
  values: number[];
  pointers: PtrArrayFrame["pointers"] = [];
  vars: PtrVar[] = [];
  output: string[] = [];
  frames: PtrArrayFrame[] = [];
  private prevVars = new Map<string, string>();

  constructor(
    public name: string,
    values: number[],
    public d = 1000,
    public t = 4,
  ) {
    this.values = [...values];
  }

  addr(i: number) {
    return this.d + i * this.t;
  }

  setVar(region: string, name: string, value: string) {
    const v = this.vars.find((x) => x.region === region && x.name === name);
    if (v) v.value = value;
    else this.vars.push({ region, name, value });
  }

  dropRegion(region: string) {
    this.vars = this.vars.filter((v) => v.region !== region);
  }

  step(
    line: number | null,
    message: string,
    o: { read?: number[]; changed?: number[]; expr?: PtrArrayFrame["expr"]; question?: Question; ghosts?: { name: string; index: number }[] } = {},
  ) {
    const cellState: PtrArrayFrame["cellState"] = {};
    o.read?.forEach((i) => (cellState[i] = "read"));
    o.changed?.forEach((i) => (cellState[i] = "changed"));
    const vars = this.vars.map((v) => {
      const key = `${v.region}.${v.name}`;
      const before = this.prevVars.get(key);
      return { ...v, state: before === undefined ? ("new" as const) : before !== v.value ? ("changed" as const) : undefined };
    });
    this.frames.push({
      name: this.name,
      values: [...this.values],
      d: this.d,
      t: this.t,
      pointers: [...this.pointers.map((p) => ({ ...p })), ...(o.ghosts ?? []).map((g) => ({ ...g, ghost: true }))],
      cellState,
      vars,
      line,
      message,
      output: [...this.output],
      expr: o.expr,
      question: o.question,
    });
    this.prevVars = new Map(this.vars.map((v) => [`${v.region}.${v.name}`, v.value]));
  }
}

/** Slides 17 and 28: T ≡ &T[0], int *p = T, then p + i, *(p + i), p++ (d = 1000, t = 4). */
export function arithmetiqueScenario(): PtrScenario {
  const code = [
    "int T[4] = {10, 20, 30, 40};",
    "int *p = T;          // p = &T[0]",
    "cout << *p;",
    "cout << *(p + 2);",
    "p++;",
    "*p = 99;",
    "cout << p[2];        // p[2] ≡ *(p + 2)",
  ];
  const s = new PtrScene("T", [10, 20, 30, 40]);
  s.setVar("main", "T", "1000");
  s.step(0, "T occupe 4 cases consécutives à partir de l'adresse d = 1000, avec t = 4 octets par int : T[i] est à l'adresse d + i × t. Le nom T n'est pas une variable ordinaire : c'est un pointeur constant vers le premier élément, T ≡ &T[0] = 1000.", {
    expr: { text: "T", value: "1000" },
  });
  s.pointers = [{ name: "p", index: 0 }];
  s.setVar("main", "p", "1000");
  s.step(1, "int *p = T : p reçoit l'adresse de T[0]. p pointe sur T[0].");
  s.output.push("10");
  s.step(2, "*p : la valeur rangée à l'adresse contenue dans p, donc T[0] = 10.", {
    read: [0],
    expr: { text: "*p", value: "10" },
    question: {
      prompt: "Que vaut *(p + 2) ?",
      options: ["12", "30", "1002", "1008"],
      answer: 1,
      explain: "p + 2 avance de 2 éléments : 1000 + 2 × 4 = 1008, l'adresse de T[2]. *(p + 2) = T[2] = 30.",
    },
  });
  s.output.push("30");
  s.step(3, "p + 2 n'ajoute pas 2 octets mais 2 éléments : 1000 + 2 × 4 = 1008, l'adresse de T[2]. Donc *(p + 2) = T[2] = 30.", {
    read: [2],
    ghosts: [{ name: "p+2", index: 2 }],
    expr: { text: "p + 2", value: "1008" },
  });
  s.pointers = [{ name: "p", index: 1 }];
  s.setVar("main", "p", "1004");
  s.step(4, "p++ fait avancer p d'un élément (4 octets) : p = 1004, il pointe maintenant sur T[1].", {
    expr: { text: "p", value: "1004" },
  });
  s.values[1] = 99;
  s.step(5, "*p = 99 écrit dans la case pointée par p : T[1] devient 99.", {
    changed: [1],
    question: {
      prompt: "p pointe sur T[1]. Que vaut p[2] ?",
      options: ["20", "30", "40", "99"],
      answer: 2,
      explain: "p[2] ≡ *(p + 2). p est sur T[1], donc p + 2 est sur T[3] = 40.",
    },
  });
  s.output.push("40");
  s.step(6, "p[2] est la même chose que *(p + 2). p est sur T[1], donc p + 2 est sur T[3] : on affiche 40. De la même façon, T[i] ≡ *(T + i).", {
    read: [3],
    ghosts: [{ name: "p+2", index: 3 }],
    expr: { text: "p[2]", value: "40" },
  });
  return { id: "arithmetique", title: "p + i et *(p + i)", code, frames: s.frames };
}

/** Walk over the whole array with a pointer. */
export function parcoursScenario(): PtrScenario {
  const code = [
    "int T[4] = {10, 20, 30, 40};",
    "int somme = 0;",
    "for (int *p = T; p < T + 4; p++)",
    "    somme += *p;",
    "cout << somme;",
  ];
  const n = 4;
  const s = new PtrScene("T", [10, 20, 30, 40]);
  s.setVar("main", "T", "1000");
  s.step(0, "Le tableau T commence à l'adresse 1000.");
  s.setVar("main", "somme", "0");
  s.step(1, "somme vaut 0.");
  let somme = 0;
  const end = 1000 + 4 * n;
  for (let i = 0; i <= n; i++) {
    s.pointers = [{ name: "p", index: i }];
    s.setVar("main", "p", String(1000 + 4 * i));
    if (i < n) {
      s.step(2, `${i === 0 ? "p = T = 1000. " : `p++ : p = ${1000 + 4 * i}. `}Test p < T + 4 : ${1000 + 4 * i} < ${end} → vrai, on continue.`, {
        expr: { text: "p < T + 4", value: "vrai" },
      });
      somme += s.values[i];
      s.setVar("main", "somme", String(somme));
      s.step(3, `*p = ${s.values[i]}, donc somme = ${somme - s.values[i]} + ${s.values[i]} = ${somme}.`, { read: [i] });
    } else {
      s.step(2, `p++ : p = ${end} = T + 4, juste après la dernière case. Test p < T + 4 : faux, la boucle s'arrête. (On peut calculer cette adresse, mais pas lire *p.)`, {
        expr: { text: "p < T + 4", value: "faux" },
      });
    }
  }
  s.pointers = [];
  s.output.push(String(somme));
  s.step(4, `On affiche ${somme}. On a parcouru tout le tableau en déplaçant un pointeur, sans utiliser d'indice.`);
  return { id: "parcours", title: "Parcourir un tableau avec un pointeur", code, frames: s.frames };
}

/** Slide 18: passing an array to a function — no copy, the function can modify it. */
export function annuleScenario(): PtrScenario {
  const code = [
    "void annule(int *V, int n) {",
    "    for (int i = 0; i < n; i++)",
    "        V[i] = 0;",
    "}",
    "",
    "int T[4] = {7, 3, 9, 5};",
    "annule(T, 4);",
    "// T vaut maintenant {0, 0, 0, 0}",
  ];
  const s = new PtrScene("T", [7, 3, 9, 5]);
  const F = "annule(int *V, int n)";
  s.setVar("main", "T", "1000");
  s.step(5, "Dans main, le tableau T = {7, 3, 9, 5} commence à l'adresse 1000.");
  s.setVar(F, "V", "1000");
  s.setVar(F, "n", "4");
  s.pointers = [{ name: "V", index: 0 }];
  s.step(6, "Appel annule(T, 4) : le tableau n'est PAS recopié. V reçoit seulement l'adresse de T[0] (1000). C'est un passage par valeur… de l'adresse.", {
    question: {
      prompt: "Après l'appel, que contient T dans main ?",
      options: ["{7, 3, 9, 5}", "{0, 0, 0, 0}", "Ça dépend de n"],
      answer: 1,
      explain: "V pointe sur les vraies cases de T : V[i] = 0 modifie T directement.",
    },
  });
  for (let i = 0; i < 4; i++) {
    s.setVar(F, "i", String(i));
    s.step(1, `i = ${i} < n = 4 : on continue.`, { ghosts: i > 0 ? [{ name: `V+${i}`, index: i }] : [] });
    s.values[i] = 0;
    s.step(2, `V[${i}] = 0 : on écrit 0 à l'adresse 1000 + ${i} × 4 = ${1000 + 4 * i}, qui est la case T[${i}] de main.`, {
      changed: [i],
      ghosts: i > 0 ? [{ name: `V+${i}`, index: i }] : [],
    });
  }
  s.setVar(F, "i", "4");
  s.step(1, "i = 4 : la boucle s'arrête.");
  s.dropRegion(F);
  s.pointers = [];
  s.step(3, "Fin de annule : V, n et i disparaissent… mais T a été modifié. Pas de recopie (gain de temps) et la fonction peut modifier le tableau.");
  s.step(7, "T vaut {0, 0, 0, 0}.");
  return { id: "annule", title: "Passer un tableau à une fonction", code, frames: s.frames };
}

/* ------------------------------------------------------------------ */
/* Slides 22–23: 2D array int **T                                      */
/* ------------------------------------------------------------------ */

export type MatrixFrame = {
  rows: number;
  cols: number;
  tState: "garbage" | "set" | "dangling";
  ptrArray: "none" | "allocated" | "freed";
  /** Row i: not allocated, allocated or freed. */
  rowState: ("none" | "allocated" | "freed")[];
  values: (number | null)[][];
  focus?: { row?: number; cell?: [number, number] };
  line: number | null;
  message: string;
  question?: Question;
};

export function matriceScenario(): { code: string[]; frames: MatrixFrame[] } {
  const rows = 4;
  const cols = 4;
  const code = [
    "int **T;",
    "T = new int*[nb_row];        // nb_row = 4",
    "for (int i = 0; i < nb_row; ++i)",
    "    T[i] = new int[nb_col];  // nb_col = 4",
    "T[2][1] = 7;",
    "for (int i = 0; i < nb_row; ++i)",
    "    delete [] T[i];",
    "delete [] T;",
  ];
  const frames: MatrixFrame[] = [];
  const st: Omit<MatrixFrame, "line" | "message"> = {
    rows,
    cols,
    tState: "garbage",
    ptrArray: "none",
    rowState: Array(rows).fill("none"),
    values: Array.from({ length: rows }, () => Array(cols).fill(null)),
  };
  const push = (line: number | null, message: string, extra: Partial<MatrixFrame> = {}) =>
    frames.push({ ...st, rowState: [...st.rowState], values: st.values.map((r) => [...r]), line, message, ...extra });

  push(0, "T est un double pointeur (int **) : il pointera sur un tableau de pointeurs. Pour l'instant il n'est pas initialisé.");
  st.tState = "set";
  st.ptrArray = "allocated";
  push(1, "1er temps : new int*[nb_row] alloue un tableau de 4 pointeurs (type int*). T contient son adresse. Les cases T[0]…T[3] ne pointent encore sur rien.");
  for (let i = 0; i < rows; i++) {
    st.rowState[i] = "allocated";
    push(3, `2e temps, i = ${i} : T[${i}] = new int[nb_col] alloue une ligne de 4 entiers. T[${i}] (un int*) contient l'adresse de cette ligne.`, {
      focus: { row: i },
      ...(i === rows - 1
        ? {
            question: {
              prompt: "Quel est le type de T[2] ?",
              options: ["int", "int*", "int**"],
              answer: 1,
              explain: "T est un int** ; T[2] est une case du tableau de pointeurs, donc un int* (l'adresse de la ligne 2). T[2][1] est un int.",
            },
          }
        : {}),
    });
  }
  st.values[2][1] = 7;
  push(4, "T[2][1] = 7 : on suit T, puis la case T[2] (un int*), qui mène à la ligne 2 ; dans cette ligne on prend la case 1.", {
    focus: { row: 2, cell: [2, 1] },
  });
  for (let i = 0; i < rows; i++) {
    st.rowState[i] = "freed";
    push(6, `Libération : delete [] T[${i}] libère la ligne ${i}.`, { focus: { row: i } });
  }
  st.ptrArray = "freed";
  st.tState = "dangling";
  push(7, "Enfin delete [] T libère le tableau de pointeurs. Il faut libérer les lignes AVANT, sinon on perd leurs adresses (fuite de mémoire).");
  return { code, frames };
}
