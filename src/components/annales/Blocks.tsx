import { Fragment } from "react";
import type { Block } from "@/content/annales/types";
import { C, Code } from "@/components/ui/Lesson";
import { Figure } from "./Figures";

/** Text with `inline code` between backticks. */
export function Rich({ text }: { text: string }) {
  const parts = text.split("`");
  return (
    <>
      {parts.map((p, k) => (k % 2 === 1 ? <C key={k}>{p}</C> : <Fragment key={k}>{p}</Fragment>))}
    </>
  );
}

/** Console output, one line per printed line. */
export function Output({ lines }: { lines: string[] }) {
  return (
    <pre className="max-w-3xl overflow-x-auto rounded-xl border border-line bg-bg px-4 py-3 font-mono text-[13px] leading-6">
      <span className="mb-1 block text-[11px] text-muted select-none">Affichage</span>
      {lines.map((l, k) => (
        <div key={k}>{l}</div>
      ))}
    </pre>
  );
}

export function Blocks({ blocks }: { blocks: Block[] }) {
  return (
    <div className="space-y-3">
      {blocks.map((b, k) => {
        switch (b.t) {
          case "p":
            return (
              <p key={k} className="max-w-3xl leading-relaxed">
                <Rich text={b.text} />
              </p>
            );
          case "code":
            return <Code key={k} lang={b.lang}>{b.code}</Code>;
          case "out":
            return <Output key={k} lines={b.lines} />;
          case "note":
            return (
              <p key={k} className="max-w-3xl rounded-lg border border-line bg-elev px-3 py-2 text-sm leading-relaxed text-muted">
                <Rich text={b.text} />
              </p>
            );
          case "list": {
            const Tag = b.ordered ? "ol" : "ul";
            return (
              <Tag key={k} start={b.start} className={`max-w-3xl space-y-2 pl-6 leading-relaxed ${b.ordered ? "list-decimal" : "list-disc"}`}>
                {b.items.map((it, i) => (
                  <li key={i}>
                    <Rich text={it} />
                  </li>
                ))}
              </Tag>
            );
          }
          case "table":
            return (
              <div key={k} className="max-w-3xl overflow-x-auto rounded-xl border border-line">
                <table className="w-full min-w-[32rem] text-left text-sm">
                  <thead className="bg-elev text-xs text-muted">
                    <tr>
                      {b.head.map((h) => (
                        <th key={h} className="px-3 py-2 font-medium">
                          {h}
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {b.rows.map((r, i) => (
                      <tr key={i} className="border-t border-line">
                        {r.map((c, j) => (
                          <td key={j} className="px-3 py-2 align-top">
                            <Rich text={c} />
                          </td>
                        ))}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            );
          case "figure":
            return <Figure key={k} id={b.id} />;
        }
      })}
    </div>
  );
}
