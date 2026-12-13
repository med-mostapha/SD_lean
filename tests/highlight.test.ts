import { describe, expect, it } from "vitest";
import { tokenize, type TokenKind } from "@/lib/highlight";

const kinds = (line: string, lang: "cpp" | "pseudo" = "cpp") =>
  tokenize(line, lang)
    .filter((t) => t.kind !== "plain")
    .map((t) => [t.text, t.kind] as [string, TokenKind]);

describe("tokenize", () => {
  it("rend la ligne d'origine", () => {
    for (const l of ["int *p = &x;", "    for (int i = 0; i < n; i++)", 'cout << x << " " << y; // fin', "Pour i ← 0 à n-2 faire"]) {
      expect(tokenize(l).map((t) => t.text).join("")).toBe(l);
    }
  });

  it("C++ : types, variables, opérateurs, nombres", () => {
    expect(kinds("int *p = &x;")).toEqual([
      ["int", "type"],
      ["*", "op"],
      ["p", "var"],
      ["=", "op"],
      ["&", "op"],
      ["x", "var"],
      [";", "op"],
    ]);
    expect(kinds("for (int i = 0; i < n; i++)")).toContainEqual(["for", "kw"]);
    expect(kinds("for (int i = 0; i < n; i++)")).toContainEqual(["0", "num"]);
  });

  it("C++ : fonctions, mots-clés, chaînes et commentaires", () => {
    const k = kinds('void swap(int *a, int *b) { p = new int; } // échange');
    expect(k).toContainEqual(["void", "type"]);
    expect(k).toContainEqual(["swap", "fn"]);
    expect(k).toContainEqual(["new", "kw"]);
    expect(k).toContainEqual(["// échange", "com"]);
    expect(kinds('cout << " ";')).toContainEqual(['" "', "str"]);
  });

  it("pseudo-code : mots-clés français", () => {
    const k = kinds("Pour i ← 0 à n-2 faire", "pseudo");
    expect(k).toContainEqual(["Pour", "kw"]);
    expect(k).toContainEqual(["à", "kw"]);
    expect(k).toContainEqual(["faire", "kw"]);
    expect(k).toContainEqual(["i", "var"]);
    expect(kinds("        échanger(tab[i], tab[min])", "pseudo")).toContainEqual(["échanger", "fn"]);
    expect(kinds("    Tant que j ≥ 0 et tab[j] > valeur faire", "pseudo")).toContainEqual(["et", "kw"]);
  });
});
