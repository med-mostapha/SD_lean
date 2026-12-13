import { tokenClass, tokenize, type CodeLang } from "@/lib/highlight";

/**
 * One line of code, colored like an editor. Wrapped in one span: inside a flex row,
 * whitespace-only text between elements would otherwise be dropped.
 */
export function CodeText({ text, lang = "cpp" }: { text: string; lang?: CodeLang }) {
  return (
    <span className="whitespace-pre">
      {tokenize(text, lang).map((t, k) =>
        t.kind === "plain" ? (
          t.text
        ) : (
          <span key={k} className={tokenClass[t.kind]}>
            {t.text}
          </span>
        ),
      )}
    </span>
  );
}
