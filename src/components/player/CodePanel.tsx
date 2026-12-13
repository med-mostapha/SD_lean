"use client";

import { useEffect, useRef, useState } from "react";
import type { Listing } from "@/content/tris";
import { CodeText } from "@/components/ui/CodeText";

/** Pseudo-code / C++ tabs; the lines of the current step are highlighted and kept in view. */
export function CodePanel({ pseudo, cpp, line }: { pseudo: Listing[]; cpp: Listing[]; line: string | null }) {
  const [tab, setTab] = useState<"pseudo" | "cpp">("pseudo");
  const boxRef = useRef<HTMLDivElement>(null);
  const listings = tab === "pseudo" ? pseudo : cpp;

  // Scroll inside the panel only (never the page) to show the active line.
  useEffect(() => {
    const box = boxRef.current;
    const el = box?.querySelector<HTMLElement>("[data-active='true']");
    if (!box || !el) return;
    const top = el.offsetTop - box.offsetTop;
    if (top < box.scrollTop || top + el.offsetHeight > box.scrollTop + box.clientHeight) {
      box.scrollTo({ top: top - box.clientHeight / 3, behavior: "smooth" });
    }
  }, [line, tab]);

  return (
    <div className="glass overflow-hidden rounded-xl">
      <div className="flex border-b border-line" role="tablist" aria-label="Langage">
        {(
          [
            ["pseudo", "Pseudo-code (cours)"],
            ["cpp", "C++"],
          ] as const
        ).map(([key, label]) => (
          <button
            key={key}
            type="button"
            role="tab"
            aria-selected={tab === key}
            onClick={() => setTab(key)}
            className={`min-h-11 flex-1 px-3 text-sm font-medium ${tab === key ? "border-b-2 border-fg text-fg" : "text-muted hover:text-fg"}`}
          >
            {label}
          </button>
        ))}
      </div>
      <div ref={boxRef} className="relative max-h-80 overflow-auto py-2 lg:max-h-[28rem]">
        {listings.map((l, li) => (
          <div key={li} className={li > 0 ? "mt-3" : ""}>
            {l.title && <p className="px-3 pb-1 text-xs text-muted">{l.title}</p>}
            <pre className="font-mono text-[12px] leading-6 sm:text-[13px]">
              {l.lines.map(([id, text], k) => {
                const active = id !== null && id === line;
                return (
                  <div
                    key={k}
                    data-active={active}
                    className={`border-l-2 px-3 whitespace-pre ${active ? "border-active bg-active/15" : "border-transparent opacity-80"}`}
                  >
                    {text ? <CodeText text={text} lang={tab === "pseudo" ? "pseudo" : "cpp"} /> : " "}
                  </div>
                );
              })}
            </pre>
          </div>
        ))}
      </div>
    </div>
  );
}
