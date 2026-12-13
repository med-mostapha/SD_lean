import type { Question } from "@/lib/algorithms/types";

/**
 * Linked lists (slides 34–48) and the linked stack (slides 54–60), drawn as nodes [val | suiv].
 * Nodes are listed in chain order: each node's `next` is the node displayed right after it (or NULL).
 */

export type NodeMark = "active" | "new" | "read" | "freed" | "lost";

export type LNode = {
  id: string;
  addr: number;
  /** null: not set yet ("?"). */
  val: number | null;
  /** id of the next node, null = NULL, undefined = not set yet ("?"). */
  next: string | null | undefined;
  /** Doubly linked lists only: id of the previous node (same conventions). Absent for simple lists. */
  prev?: string | null;
};

/** A pointer variable outside the list (tête, L, P, Q, p, nouveau…). undefined = not initialized. */
export type ListPtr = { name: string; to: string | null | undefined };

export type ListFrame = {
  nodes: LNode[];
  ptrs: ListPtr[];
  marks: Record<string, NodeMark>;
  /** Field just written. */
  cell?: { id: string; field: "val" | "next" | "prev" };
  /** Name of the link field: suiv (lists) or prec (stacks). */
  link: "suiv" | "prec";
  line: number | null;
  message: string;
  expr?: { text: string; value: string };
  output?: string[];
  question?: Question;
};

export type ListScenario = { frames: ListFrame[]; code: string[]; lang: "cpp" | "pseudo" };

/** Addresses of slide 35: 10 at 1000, 20 at 2000, 30 at 3000, 40 at 4000. */
export const addrOf = (v: number) => v * 100;

class ListScene {
  nodes: LNode[] = [];
  ptrs: ListPtr[] = [];
  output: string[] = [];
  frames: ListFrame[] = [];
  constructor(public link: "suiv" | "prec") {}

  node(id: string) {
    return this.nodes.find((n) => n.id === id)!;
  }
  ptr(name: string, to: string | null | undefined) {
    const p = this.ptrs.find((x) => x.name === name);
    if (p) p.to = to;
    else this.ptrs.push({ name, to });
  }
  target(name: string) {
    return this.ptrs.find((x) => x.name === name)?.to;
  }
  dropPtr(name: string) {
    this.ptrs = this.ptrs.filter((p) => p.name !== name);
  }
  /** Allocate a node, placed before `before` (or at the end). */
  alloc(id: string, addr: number, before?: string | null) {
    const n: LNode = { id, addr, val: null, next: undefined };
    const k = before ? this.nodes.findIndex((x) => x.id === before) : -1;
    if (k < 0) this.nodes.push(n);
    else this.nodes.splice(k, 0, n);
  }
  remove(id: string) {
    this.nodes = this.nodes.filter((n) => n.id !== id);
  }
  step(line: number | null, message: string, extra: Partial<Pick<ListFrame, "marks" | "cell" | "expr" | "question">> = {}) {
    this.frames.push({
      nodes: this.nodes.map((n) => ({ ...n })),
      ptrs: this.ptrs.map((p) => ({ ...p })),
      marks: extra.marks ?? {},
      cell: extra.cell,
      link: this.link,
      line,
      message,
      expr: extra.expr,
      output: [...this.output],
      question: extra.question,
    });
  }
}


/* ------------------------------------------------------------------ */
/* Construire une liste avec cons (même principe que empiler, slide 57) */
/* ------------------------------------------------------------------ */

export const consCode = [
  "cons(L : Liste, E : Élément)",
  "Entrée : L, E",
  "Sortie : L",
  "Q → Allouer(Q)      (Q de type *Place)",
  "Q->val ← E",
  "Q->suiv ← L",
  "L ← Q               (ou retourner Q)",
];

/** L ← ListeVide, then cons(L, 40), cons(L, 30), cons(L, 20), cons(L, 10) → [10, 20, 30, 40] as on slide 35. */
export function consScenario(values = [40, 30, 20, 10]): ListScenario {
  const s = new ListScene("suiv");
  s.ptr("L", null);
  s.step(null, "L ← ListeVide : L vaut NULL, la liste ne contient aucun nœud. On va ajouter les éléments au début avec cons.");
  values.forEach((v, k) => {
    const id = `n${v}`;
    s.ptr("Q", undefined);
    s.step(0, `cons(L, ${v}) : on ajoute ${v} au début de la liste.`);
    s.alloc(id, addrOf(v), s.target("L") ?? undefined);
    s.ptr("Q", id);
    s.step(3, `Allouer(Q) : un nouveau nœud est créé à l'adresse ${addrOf(v)}. Q pointe dessus ; ses champs ne sont pas encore remplis.`, {
      marks: { [id]: "new" },
    });
    s.node(id).val = v;
    s.step(4, `Q->val ← ${v} : on range la valeur dans le nœud.`, { marks: { [id]: "new" }, cell: { id, field: "val" } });
    const old = s.target("L") ?? null;
    s.node(id).next = old;
    s.step(
      5,
      old === null
        ? "Q->suiv ← L : L vaut NULL, donc le nouveau nœud est aussi le dernier."
        : `Q->suiv ← L : le nouveau nœud pointe vers l'ancienne tête (${s.node(old).val}, adresse ${s.node(old).addr}).`,
      {
        marks: { [id]: "new" },
        cell: { id, field: "next" },
        question:
          k === 1
            ? {
                prompt: `Que contient le champ suiv du nouveau nœud ${v} ?`,
                options: ["NULL", String(addrOf(values[0])), String(addrOf(v))],
                answer: 1,
                explain: `Q->suiv reçoit L, c'est-à-dire l'adresse de l'ancienne tête : ${addrOf(values[0])}.`,
              }
            : undefined,
      },
    );
    s.ptr("L", id);
    s.step(6, `L ← Q : L pointe maintenant sur le nouveau nœud. premier(L) = ${v}.`, { marks: { [id]: "active" } });
  });
  s.dropPtr("Q");
  s.step(
    null,
    `Résultat : L → ${[...values].reverse().join(" → ")} → NULL. Les nœuds ne sont pas contigus en mémoire : chacun connaît seulement l'adresse du suivant.`,
  );
  return { frames: s.frames, code: consCode, lang: "pseudo" };
}

/* ------------------------------------------------------------------ */
/* Parcourir une liste : accès séquentiel depuis la tête                */
/* ------------------------------------------------------------------ */

export const parcoursCode = [
  "Place *P = L;            // P ← tête(L)",
  "while (P != NULL) {",
  "    cout << P->val << \" \";  // contenu(P)",
  "    P = P->suiv;         // P ← succ(P)",
  "}",
];

/** Build L = [values] directly (no animation). */
function buildList(s: ListScene, values: number[], name = "L") {
  values.forEach((v) => s.alloc(`n${v}`, addrOf(v)));
  values.forEach((v) => (s.node(`n${v}`).val = v));
  values.forEach((v, k) => (s.node(`n${v}`).next = k + 1 < values.length ? `n${values[k + 1]}` : null));
  s.ptr(name, values.length ? `n${values[0]}` : null);
}

export function parcoursScenario(values = [10, 20, 30, 40]): ListScenario {
  const s = new ListScene("suiv");
  buildList(s, values);
  s.step(null, `La liste L = [${values.join(", ")}] (slide 35). Pour la parcourir, on part de la tête et on suit les champs suiv.`);
  s.ptr("P", `n${values[0]}`);
  s.step(0, `P ← tête(L) : P reçoit l'adresse du premier nœud, ${addrOf(values[0])}.`, { marks: { [`n${values[0]}`]: "active" } });
  values.forEach((v, k) => {
    const id = `n${v}`;
    s.step(1, `P = ${addrOf(v)} ≠ NULL : on continue.`, { marks: { [id]: "active" } });
    s.output.push(String(v));
    s.output = [s.output.join(" ")];
    s.step(2, `contenu(P) = P->val = ${v} : on l'affiche.`, { marks: { [id]: "read" }, cell: { id, field: "val" } });
    const nxt = k + 1 < values.length ? `n${values[k + 1]}` : null;
    s.ptr("P", nxt);
    s.step(
      3,
      nxt ? `P ← P->suiv : P avance au nœud suivant, adresse ${addrOf(values[k + 1])}.` : "P ← P->suiv : le dernier nœud pointe vers NULL, P vaut NULL.",
      {
        marks: nxt ? { [nxt]: "active" } : {},
        cell: { id, field: "next" },
        question:
          k === 1
            ? {
                prompt: "Après P ← P->suiv, quelle valeur est dans le nœud pointé par P ?",
                options: values.map(String),
                answer: 2,
                explain: `P->suiv du nœud ${v} contient ${addrOf(values[2])} : le nœud qui contient ${values[2]}.`,
              }
            : undefined,
      },
    );
  });
  s.step(1, "P = NULL : la boucle s'arrête.");
  s.step(
    null,
    `Fin du parcours. Pour atteindre le nœud de rang i, il faut suivre i fois suiv depuis la tête : l'accès est séquentiel, contrairement à T[i] dans un tableau.`,
  );
  return { frames: s.frames, code: parcoursCode, lang: "cpp" };
}

/* ------------------------------------------------------------------ */
/* Opérations du type Liste (slides 38–39) on L = [10, 20, 30]          */
/* ------------------------------------------------------------------ */

export type ListOpId = "listeVide" | "tete" | "contenu" | "cons" | "succ" | "premier" | "fin";

export type ListOpResult = {
  /** The expression evaluated, e.g. "Contenu(tête(L))". */
  expr: string;
  value: string;
  /** What the operation returns: a place (a node), an element (a value) or a list. */
  kind: "place" | "element" | "liste";
  /** Nodes to show (chain order) and pointers. */
  nodes: LNode[];
  ptrs: ListPtr[];
  marks: Record<string, NodeMark>;
  explain: string;
};

export const listOps: { id: ListOpId; label: string; signature: string; role: string }[] = [
  { id: "listeVide", label: "ListeVide", signature: "→ Liste", role: "Créer une liste vide." },
  { id: "tete", label: "tête", signature: "Liste → Place", role: "Retourner la position du premier nœud." },
  { id: "contenu", label: "Contenu", signature: "Place → Élément", role: "Récupérer la valeur stockée à une position donnée." },
  { id: "cons", label: "Cons", signature: "Liste × Élément → Liste", role: "Ajouter un nouvel élément au début de la liste." },
  { id: "succ", label: "Succ", signature: "Place → Place", role: "Retourner la position du nœud suivant." },
  { id: "premier", label: "Premier", signature: "Liste → Élément", role: "Retourner la valeur du premier élément." },
  { id: "fin", label: "Fin", signature: "Liste → Liste", role: "Retourner la liste sans son premier élément." },
];

export const listNodes = (values: number[]): LNode[] =>
  values.map((v, k) => ({ id: `n${v}`, addr: addrOf(v), val: v, next: k + 1 < values.length ? `n${values[k + 1]}` : null }));

/** The example of slide 39: L = [10, 20, 30]. */
export function applyListOp(op: ListOpId, values = [10, 20, 30]): ListOpResult {
  const nodes = listNodes(values);
  const L: ListPtr = { name: "L", to: nodes[0]?.id ?? null };
  const [a, b] = nodes;
  switch (op) {
    case "listeVide":
      return { expr: "L = ListeVide()", value: "L = NULL", kind: "liste", nodes: [], ptrs: [{ name: "L", to: null }], marks: {}, explain: "Une liste vide ne contient aucun nœud : L vaut NULL." };
    case "tete":
      return {
        expr: "tête(L)",
        value: `${a.addr} (position du nœud contenant ${a.val})`,
        kind: "place",
        nodes,
        ptrs: [L, { name: "tête(L)", to: a.id }],
        marks: { [a.id]: "active" },
        explain: "tête retourne une Place : l'adresse du premier nœud, pas sa valeur.",
      };
    case "contenu":
      return {
        expr: "Contenu(tête(L))",
        value: String(a.val),
        kind: "element",
        nodes,
        ptrs: [L],
        marks: { [a.id]: "read" },
        explain: "Contenu prend une Place et retourne l'Élément rangé dans ce nœud.",
      };
    case "cons": {
      const n: LNode = { id: "n5", addr: 500, val: 5, next: a.id };
      return {
        expr: "Cons(L, 5)",
        value: `[5, ${values.join(", ")}]`,
        kind: "liste",
        nodes: [n, ...nodes],
        ptrs: [{ name: "Cons(L, 5)", to: n.id }],
        marks: { n5: "new" },
        explain: "Cons crée un nouveau nœud au début ; son suiv pointe vers l'ancienne tête.",
      };
    }
    case "succ":
      return {
        expr: "Succ(tête(L))",
        value: `${b.addr} (position du nœud contenant ${b.val})`,
        kind: "place",
        nodes,
        ptrs: [L, { name: "Succ(tête(L))", to: b.id }],
        marks: { [b.id]: "active" },
        explain: "Succ retourne la Place du nœud suivant : on suit le champ suiv.",
      };
    case "premier":
      return { expr: "Premier(L)", value: String(a.val), kind: "element", nodes, ptrs: [L], marks: { [a.id]: "read" }, explain: "Premier retourne directement la valeur du premier élément." };
    case "fin":
      return {
        expr: "Fin(L)",
        value: `[${values.slice(1).join(", ")}]`,
        kind: "liste",
        nodes,
        ptrs: [L, { name: "Fin(L)", to: b.id }],
        marks: { [b.id]: "active", [a.id]: "freed" },
        explain: "Fin retourne la liste qui commence au deuxième nœud : la même chaîne, sans le premier élément.",
      };
  }
}

/* ------------------------------------------------------------------ */
/* Axiomes (slides 40–43), sur des listes écrites comme des tableaux     */
/* ------------------------------------------------------------------ */

export const ax = {
  cons: (L: number[], e: number) => [e, ...L],
  premier: (L: number[]) => {
    if (!L.length) throw new Error("premier(listevide) n'est pas défini");
    return L[0];
  },
  fin: (L: number[]) => {
    if (!L.length) throw new Error("fin(listevide) n'est pas défini");
    return L.slice(1);
  },
  /** A place is represented by the rank of the node in the list. */
  tete: (L: number[]) => {
    if (!L.length) throw new Error("tête(listevide) n'est pas défini");
    return 0;
  },
  contenu: (L: number[], place: number) => L[place],
};

/* ------------------------------------------------------------------ */
/* Implémentation d'une pile chaînée (slides 54–60)                     */
/* ------------------------------------------------------------------ */

export const empilerCode = [
  "typedef Place* Pile;",
  "",
  "void empiler(Pile &p, int e) {",
  "    Place *nouveau = new Place;  // Allouer",
  "    nouveau->val = e;",
  "    nouveau->prec = p;",
  "    p = nouveau;",
  "}",
  "",
  "Pile p = NULL;   // pileVide",
  "empiler(p, 10);",
  "empiler(p, 20);",
  "empiler(p, 30);",
];

const STACK_ADDR: Record<number, number> = { 10: 7000, 20: 4000, 30: 9000 };

/** Slides 58–60: p = NULL, then push 10, 20, 30 → p → [30] → [20] → [10 | NULL]. */
export function empilerScenario(values = [10, 20, 30]): ListScenario {
  const s = new ListScene("prec");
  s.ptr("p", null);
  s.step(9, "Situation de départ : la pile est vide, p = NULL.");
  values.forEach((v, k) => {
    const id = `s${v}`;
    const addr = STACK_ADDR[v] ?? 1000 + v * 10;
    s.step(10 + k, `empiler(p, ${v}) : on empile ${v}.`);
    s.alloc(id, addr, s.target("p") ?? undefined);
    s.ptr("nouveau", id);
    s.step(3, `On crée un nouveau nœud (adresse ${addr}) : val = ?, prec = ?.`, { marks: { [id]: "new" } });
    s.node(id).val = v;
    s.step(4, `nouveau->val = ${v}.`, { marks: { [id]: "new" }, cell: { id, field: "val" } });
    const old = s.target("p") ?? null;
    s.node(id).next = old;
    s.step(
      5,
      old === null
        ? "nouveau->prec = p : p vaut NULL, donc le nouveau nœud n'a pas de précédent."
        : `nouveau->prec = p : le nouveau nœud pointe sur l'ancien sommet [${s.node(old).val}].`,
      {
        marks: { [id]: "new" },
        cell: { id, field: "next" },
        question:
          k === 1
            ? {
                prompt: "Que vaut nouveau->prec après cette instruction ?",
                options: ["NULL", `${STACK_ADDR[values[0]]} (le nœud ${values[0]})`, `${addr} (lui-même)`],
                answer: 1,
                explain: `nouveau->prec reçoit p, qui pointe sur le nœud ${values[0]}.`,
              }
            : undefined,
      },
    );
    s.ptr("p", id);
    s.step(6, `p = nouveau : p pointe maintenant sur le nouveau sommet, ${v}.`, { marks: { [id]: "active" } });
    s.dropPtr("nouveau");
  });
  s.step(null, `Résultat : p → ${[...values].reverse().map((v) => `[${v}]`).join(" → ")} → NULL. Le sommet est le dernier élément empilé.`);
  return { frames: s.frames, code: empilerCode, lang: "cpp" };
}

export const depilerCode = [
  "int depiler(Pile &p) {",
  "    if (p == NULL) { /* erreur : pile vide */ }",
  "    Place *q = p;",
  "    int e = q->val;",
  "    p = q->prec;",
  "    delete q;",
  "    return e;",
  "}",
  "",
  "int x = depiler(p);",
];

/** Complement (not on the slides): pop the top of p → [30] → [20] → [10]. */
export function depilerScenario(values = [30, 20, 10]): ListScenario {
  const s = new ListScene("prec");
  values.forEach((v) => s.alloc(`s${v}`, STACK_ADDR[v] ?? 1000 + v * 10));
  values.forEach((v, k) => {
    s.node(`s${v}`).val = v;
    s.node(`s${v}`).next = k + 1 < values.length ? `s${values[k + 1]}` : null;
  });
  s.ptr("p", `s${values[0]}`);
  const top = `s${values[0]}`;
  const below = values.length > 1 ? `s${values[1]}` : null;
  s.step(9, `La pile après les trois empilements : p → ${values.map((v) => `[${v}]`).join(" → ")}. On dépile.`);
  s.step(1, "p ≠ NULL : la pile n'est pas vide, on peut dépiler.");
  s.ptr("q", top);
  s.step(2, "q = p : on garde l'adresse du sommet pour pouvoir le libérer.", { marks: { [top]: "active" } });
  s.step(3, `e = q->val = ${values[0]}.`, { marks: { [top]: "read" }, cell: { id: top, field: "val" }, expr: { text: "q->val", value: String(values[0]) } });
  s.ptr("p", below);
  s.step(4, below ? `p = q->prec : le sommet devient ${values[1]}.` : "p = q->prec = NULL : la pile est vide.", {
    marks: { [top]: "read", ...(below ? { [below]: "active" } : {}) },
    cell: { id: top, field: "next" },
    question: {
      prompt: "Après p = q->prec, quel est le nouveau sommet ?",
      options: values.map(String),
      answer: values.length > 1 ? 1 : 0,
      explain: `prec du sommet pointe sur l'élément empilé juste avant : ${values[1]}.`,
    },
  });
  s.step(5, "delete q : la place de l'ancien sommet est rendue au système.", { marks: { [top]: "freed" } });
  s.remove(top);
  s.dropPtr("q");
  s.output.push(String(values[0]));
  s.step(9, `depiler retourne ${values[0]} : le dernier entré est le premier sorti (LIFO).`, { marks: below ? { [below]: "active" } : {} });
  return { frames: s.frames, code: depilerCode, lang: "cpp" };
}

