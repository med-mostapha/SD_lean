"use client";

import { useEffect, useRef } from "react";
import { CodeText } from "@/components/ui/CodeText";
import type { CodeLang } from "@/lib/highlight";

export type CodeLineSpec = string | [string | null, string];

/**
 * A C++ listing with the active line highlighted.
 * Lines are plain strings (active = line index) or [id, text] pairs (active = id).
 */
export function CodeBlock({
  lines,
  active,
  title,
  lang = "cpp",
}: {
  lines: CodeLineSpec[];
  active: number | string | null;
  title?: string;
  lang?: CodeLang;
}) {
  const boxRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const box = boxRef.current;
    const el = box?.querySelector<HTMLElement>("[data-active='true']");
    if (!box || !el) return;
    // Position of the line inside the scrolling box (offsetTop depends on the offset parent, which changes with the layout).
    const top = el.getBoundingClientRect().top - box.getBoundingClientRect().top + box.scrollTop;
    if (top < box.scrollTop || top + el.offsetHeight > box.scrollTop + box.clientHeight) {
      box.scrollTo({ top: top - box.clientHeight / 3, behavior: "smooth" });
    }
  }, [active]);

  return (
    <div className="glass overflow-hidden rounded-xl">
      <p className="border-b border-line px-3 py-2 text-xs font-medium text-muted">{title ?? (lang === "cpp" ? "C++" : "Pseudo-code")}</p>
      <div ref={boxRef} className="relative max-h-80 overflow-auto py-2">
        <pre className="font-mono text-[12px] leading-6 sm:text-[13px]">
          {lines.map((l, k) => {
            const [id, text] = typeof l === "string" ? [k, l] : l;
            const on = id !== null && id === active;
            return (
              <div
                key={k}
                data-active={on}
                className={`flex border-l-2 pr-3 whitespace-pre ${on ? "border-active bg-active/15" : "border-transparent opacity-80"}`}
              >
                <span aria-hidden className="w-8 shrink-0 pr-2 text-right text-[11px] opacity-50 select-none">
                  {k + 1}
                </span>
                {text ? <CodeText text={text} lang={lang} /> : " "}
              </div>
            );
          })}
        </pre>
      </div>
    </div>
  );
}
