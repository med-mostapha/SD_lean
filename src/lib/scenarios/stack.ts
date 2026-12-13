import type { Question } from "@/lib/algorithms/types";

/** Abstract stacks (slides 49–53): a pile of items, the top (sommet) at the end of the array. */

export type StackItem = { id: string; label: string; sub?: string };
export type StackMark = "active" | "new" | "read" | "out";

export type StackFrame = {
  /** Bottom → top. */
  items: StackItem[];
  marks: Record<string, StackMark>;
  /** Item just removed (shown leaving the pile). */
  popped?: StackItem;
  line: number | null;
  message: string;
  expr?: { text: string; value: string };
  output?: string[];
  question?: Question;
};

export type StackScenario = { frames: StackFrame[]; code: string[]; lang: "cpp" | "pseudo" };

class StackScene {
  items: StackItem[] = [];
  output: string[] = [];
  frames: StackFrame[] = [];
  private n = 0;
  push(label: string, sub?: string) {
    const it = { id: `i${this.n++}`, label, sub };
    this.items.push(it);
    return it;
  }
  pop() {
    return this.items.pop();
  }
  get top() {
    return this.items[this.items.length - 1];
  }
  step(line: number | null, message: string, extra: Partial<Omit<StackFrame, "items" | "line" | "message" | "output">> = {}) {
    this.frames.push({ items: this.items.map((i) => ({ ...i })), marks: extra.marks ?? {}, line, message, output: [...this.output], ...extra });
  }
}

/** Slide 50: push(10), push(5), push(7), pop() → 7. */
export function lifoScenario(): StackScenario {
  const s = new StackScene();
  const code = ["push(10);", "push(5);", "push(7);", "pop();"];
  s.step(null, "Une pile vide. On ajoute et on retire toujours par le haut : le sommet.");
  for (const [k, v] of [10, 5, 7].entries()) {
    const it = s.push(String(v));
    s.step(k, `push(${v}) → pile : [${s.items.map((i) => i.label).join(", ")}]. ${v} est le nouveau sommet.`, { marks: { [it.id]: "new" } });
  }
  s.step(3, "pop() retire l'élément du sommet. Lequel ?", {
    marks: { [s.top.id]: "active" },
    question: {
      prompt: "Quelle valeur pop() va-t-il retirer ?",
      options: ["10", "5", "7"],
      answer: 2,
      explain: "7 est le dernier entré : c'est le premier sorti (LIFO).",
    },
  });
  const out = s.pop()!;
  s.output.push(out.label);
  s.step(3, "pop() retire 7, parce que c'est le dernier entré. Last In, First Out.", { popped: out, expr: { text: "pop()", value: "7" } });
  return { frames: s.frames, code, lang: "pseudo" };
}

/** Slides 52–53: P → pileVide, empiler 100, 17, afficher(sommet), dépiler… → 17, 100, VRAI. */
export function pileExempleScenario(): StackScenario {
  const s = new StackScene();
  const code = [
    "P → pileVide",
    "empiler(P, 100)",
    "empiler(P, 17)",
    "afficher(sommet(P))",
    "dépiler(P)",
    "afficher(sommet(P))",
    "dépiler(P)",
    "afficher(estVide(P))",
  ];
  s.step(0, "On crée une pile P vide.");
  let it = s.push("100");
  s.step(1, "On ajoute la valeur 100 au sommet de P.", { marks: { [it.id]: "new" } });
  it = s.push("17");
  s.step(2, "On ajoute 17 au sommet. Il se place au-dessus de 100.", {
    marks: { [it.id]: "new" },
  });
  s.output.push("17");
  s.step(3, "On consulte la valeur située au sommet sans la supprimer : 17.", {
    marks: { [s.top.id]: "read" },
    expr: { text: "sommet(P)", value: "17" },
    question: { prompt: "Qu'affiche afficher(sommet(P)) ?", options: ["100", "17", "Vide"], answer: 1, explain: "17 a été empilé en dernier : il est au sommet." },
  });
  let out = s.pop()!;
  s.step(4, "On supprime l'élément situé au sommet, donc 17.", { popped: out });
  s.output.push("100");
  s.step(5, "On consulte le nouveau sommet de la pile : 100.", {
    marks: { [s.top.id]: "read" },
    expr: { text: "sommet(P)", value: "100" },
    question: { prompt: "Après dépiler(P), qu'affiche afficher(sommet(P)) ?", options: ["17", "100", "Vide"], answer: 1, explain: "17 est parti : 100 redevient le sommet." },
  });
  out = s.pop()!;
  s.step(6, "On supprime l'élément situé au sommet, donc 100. La pile est vide.", { popped: out });
  s.output.push("VRAI");
  s.step(7, "On vérifie si la pile est vide. Comme elle ne contient plus aucun élément, le résultat est VRAI.", {
    expr: { text: "estVide(P)", value: "VRAI" },
    question: { prompt: "Qu'affiche afficher(estVide(P)) ?", options: ["VRAI", "FAUX"], answer: 0, explain: "Les deux éléments ont été dépilés : la pile est vide." },
  });
  return { frames: s.frames, code, lang: "pseudo" };
}

/** Slide 51: f(3) → f(2) → f(1) → f(0), then the calls end in reverse order. */
export function callStackScenario(n = 3): StackScenario {
  const s = new StackScene();
  const code = [
    "void f(int n) {",
    "    if (n == 0) return;",
    "    f(n - 1);",
    "    cout << \"fin de f(\" << n << \")\";",
    "}",
    "",
    `f(${n});`,
  ];
  const call = (k: number) => {
    const it = s.push(`f(${k})`, `n = ${k}`);
    s.step(0, k === n ? `Appel de f(${k}) : son cadre (avec n = ${k}) est posé sur la pile d'exécution.` : `f(${k + 1}) appelle f(${k}) : un nouveau cadre est posé au-dessus.`, {
      marks: { [it.id]: "new" },
      question:
        k === 1
          ? { prompt: "Quel appel est au sommet de la pile d'exécution maintenant ?", options: [`f(${n})`, "f(2)", "f(1)"], answer: 2, explain: "Le dernier appel commencé est f(1) : il est au sommet." }
          : undefined,
    });
    s.step(1, k === 0 ? "n == 0 : f(0) se termine tout de suite." : `n = ${k} ≠ 0 : on continue.`, { marks: { [it.id]: "active" } });
    if (k > 0) {
      s.step(2, `f(${k}) appelle f(${k - 1}) et attend son retour.`, { marks: { [it.id]: "active" } });
      call(k - 1);
      s.output.push(`fin de f(${k})`);
      s.step(3, `De retour dans f(${k}) : elle affiche « fin de f(${k}) ».`, { marks: { [s.top.id]: "active" } });
    }
    const out = s.pop()!;
    s.step(4, `f(${k}) se termine : son cadre est retiré du sommet.${s.top ? ` On remonte dans ${s.top.label}.` : " La pile d'exécution est vide."}`, {
      popped: out,
      marks: s.top ? { [s.top.id]: "active" } : {},
    });
  };
  s.step(6, `On appelle f(${n}). La pile d'exécution est vide.`);
  call(n);
  s.step(null, "Les appels ont commencé dans l'ordre f(3), f(2), f(1), f(0) et se sont terminés dans l'ordre inverse : c'est exactement du LIFO.");
  return { frames: s.frames, code, lang: "cpp" };
}

/* ------------------------------------------------------------------ */
/* Free play: empiler / dépiler / sommet / estVide                      */
/* ------------------------------------------------------------------ */

export type StackOp = { op: "empiler"; value: number } | { op: "depiler" } | { op: "sommet" } | { op: "estVide" };

export type StackOpResult = { stack: number[]; text: string; value?: string; error?: boolean };

export const STACK_MAX = 6;

export function stackOp(stack: number[], o: StackOp): StackOpResult {
  switch (o.op) {
    case "empiler":
      if (stack.length >= STACK_MAX) return { stack, text: `empiler(P, ${o.value})`, value: `la démo s'arrête à ${STACK_MAX} éléments`, error: true };
      return { stack: [...stack, o.value], text: `empiler(P, ${o.value})` };
    case "depiler":
      if (!stack.length) return { stack, text: "dépiler(P)", value: "erreur : la pile est vide", error: true };
      return { stack: stack.slice(0, -1), text: "dépiler(P)", value: String(stack[stack.length - 1]) };
    case "sommet":
      if (!stack.length) return { stack, text: "sommet(P)", value: "erreur : la pile est vide", error: true };
      return { stack, text: "sommet(P)", value: String(stack[stack.length - 1]) };
    case "estVide":
      return { stack, text: "estVide(P)", value: stack.length ? "FAUX" : "VRAI" };
  }
}
