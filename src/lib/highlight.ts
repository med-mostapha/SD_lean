/**
 * Tiny synchronous syntax highlighter for the C++ and the French pseudo-code of the course.
 * Colors come from CSS variables (--tok-*), set for the dark and light themes in globals.css.
 */

export type TokenKind = "kw" | "type" | "var" | "fn" | "num" | "str" | "com" | "op" | "plain";
export type Token = { text: string; kind: TokenKind };
export type CodeLang = "cpp" | "pseudo";

const CPP_TYPES = new Set(["int", "double", "float", "char", "bool", "void", "long", "short", "unsigned", "const", "auto", "string", "size_t", "Place", "Liste", "Pile"]);
const CPP_KEYWORDS = new Set([
  "for", "while", "do", "if", "else", "return", "break", "continue", "switch", "case", "default",
  "new", "delete", "nullptr", "NULL", "typedef", "true", "false", "struct", "class", "using", "namespace", "include", "sizeof",
]);

const PSEUDO_KEYWORDS = new Set([
  "Pour", "à", "faire", "FinPour", "Si", "alors", "Sinon", "FinSi", "Tant", "que", "TantQue", "FinTantQue",
  "Répéter", "Jusqu", "Procédure", "Fonction", "Retourner", "retourner", "Début", "Fin", "Var", "et", "ou", "non",
  "sortir", "vrai", "faux", "Algorithme", "Variables", "Alors", "Entrée", "Sortie", "NULL", "erreur", "VRAI", "FAUX",
]);
const PSEUDO_TYPES = new Set(["entier", "réel", "booléen", "caractère", "tableau", "Entier", "Réel", "Booléen", "Tableau", "Liste", "Place", "Pile", "pile", "Élément"]);

const ID = /^[A-Za-z_À-ÿ][\wÀ-ÿ]*/;

/** Split one line of code into colored tokens. Joining the texts gives back the line. */
export function tokenize(line: string, lang: CodeLang = "cpp"): Token[] {
  const out: Token[] = [];
  const push = (text: string, kind: TokenKind) => {
    const last = out[out.length - 1];
    if (last && last.kind === kind && (kind === "op" || kind === "plain")) last.text += text;
    else out.push({ text, kind });
  };
  let i = 0;
  while (i < line.length) {
    const rest = line.slice(i);
    let m: RegExpMatchArray | null;
    if (rest.startsWith("//")) {
      push(rest, "com");
      break;
    }
    if (lang === "cpp" && rest.startsWith("#")) {
      // #include <iostream>
      m = rest.match(/^#\w+/)!;
      push(m[0], "kw");
      i += m[0].length;
      continue;
    }
    if ((m = rest.match(/^"(?:[^"\\]|\\.)*"?/)) || (m = rest.match(/^'(?:[^'\\]|\\.)*'?/))) {
      push(m[0], "str");
      i += m[0].length;
      continue;
    }
    if ((m = rest.match(/^\s+/))) {
      push(m[0], "plain");
      i += m[0].length;
      continue;
    }
    if ((m = rest.match(/^\d+(\.\d+)?/))) {
      push(m[0], "num");
      i += m[0].length;
      continue;
    }
    if ((m = rest.match(ID))) {
      const w = m[0];
      const after = line.slice(i + w.length).match(/^\s*(.)/)?.[1];
      let kind: TokenKind;
      if (lang === "cpp") {
        kind = CPP_TYPES.has(w) ? "type" : CPP_KEYWORDS.has(w) ? "kw" : after === "(" ? "fn" : "var";
      } else {
        kind = PSEUDO_TYPES.has(w) ? "type" : PSEUDO_KEYWORDS.has(w) ? "kw" : after === "(" ? "fn" : "var";
      }
      push(w, kind);
      i += w.length;
      continue;
    }
    push(line[i], "op");
    i += 1;
  }
  return out;
}

export const tokenClass: Record<TokenKind, string> = {
  kw: "text-[var(--tok-kw)]",
  type: "text-[var(--tok-type)]",
  var: "text-[var(--tok-var)]",
  fn: "text-[var(--tok-fn)]",
  num: "text-[var(--tok-num)]",
  str: "text-[var(--tok-str)]",
  com: "text-[var(--tok-com)] italic",
  op: "text-[var(--tok-op)]",
  plain: "",
};
