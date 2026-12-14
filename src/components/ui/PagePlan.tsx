"use client";

import { useId, useRef, useState, useSyncExternalStore } from "react";
import { ArrowUp, ListTree, X } from "lucide-react";
import { jumpTo, jumpToTop } from "@/lib/jump";

type Item = { id: string; label: string };

/** Distance scrolled before the button shows up (the page header and its links are above). */
const SHOW_AFTER = 480;

function subscribe(cb: () => void) {
  window.addEventListener("scroll", cb, { passive: true });
  return () => window.removeEventListener("scroll", cb);
}
const scrolled = () => window.scrollY > SHOW_AFTER;

/**
 * "Plan de la page": a button at the bottom right, once the page is scrolled, that opens
 * the list of the page's sections (every `section[data-plan]` inside the closest
 * `[data-plan-root]`). The list is read when the button is pressed, so it always matches
 * what is on screen. A native modal <dialog>: focus stays inside, Escape closes it,
 * the page behind is inert. Jumps use replaceState, so "back" still leaves the page.
 */
export function PagePlan() {
  const show = useSyncExternalStore(subscribe, scrolled, () => false);
  const titleId = useId();
  const btn = useRef<HTMLButtonElement>(null);
  const dialog = useRef<HTMLDialogElement>(null);
  const [items, setItems] = useState<Item[]>([]);
  const [current, setCurrent] = useState<string | null>(null);

  const root = () => btn.current?.closest<HTMLElement>("[data-plan-root]") ?? null;

  const open = () => {
    const sections = [...(root()?.querySelectorAll<HTMLElement>("section[data-plan]") ?? [])];
    setItems(sections.map((s) => ({ id: s.id, label: s.dataset.plan ?? s.id })));
    // The section the reader is in: the last one whose top has passed under the header.
    const here = sections.filter((s) => s.getBoundingClientRect().top < 140).at(-1);
    setCurrent(here?.id ?? null);
    dialog.current?.showModal();
  };
  const close = () => dialog.current?.close();
  const go = (id: string | null) => {
    close();
    if (id) jumpTo(id);
    else jumpToTop(root());
  };

  return (
    <>
      <button
        ref={btn}
        type="button"
        onClick={open}
        aria-haspopup="dialog"
        tabIndex={show ? 0 : -1}
        aria-hidden={!show}
        className={`fixed bottom-4 right-4 z-40 flex min-h-11 items-center gap-2 rounded-xl border border-line bg-card px-3 text-sm font-medium shadow-md transition-[opacity,transform] duration-200 motion-reduce:transition-none ${
          show ? "opacity-100" : "pointer-events-none translate-y-3 opacity-0"
        }`}
      >
        <ListTree className="size-4" aria-hidden />
        Plan
      </button>

      <dialog
        ref={dialog}
        aria-labelledby={titleId}
        onClick={(e) => e.target === e.currentTarget && close()}
        className="fixed inset-x-0 bottom-0 top-auto m-0 max-h-[80dvh] w-full max-w-none overflow-y-auto rounded-t-2xl border border-line bg-card p-0 text-fg backdrop:bg-black/50 sm:inset-x-auto sm:bottom-4 sm:right-4 sm:w-96 sm:rounded-2xl"
      >
        <div className="sticky top-0 flex items-center justify-between border-b border-line bg-card px-4 py-2">
          <h2 id={titleId} className="font-semibold">
            Plan de la page
          </h2>
          <button type="button" onClick={close} aria-label="Fermer le plan" className="grid size-11 place-items-center rounded-lg hover:bg-elev">
            <X className="size-5" aria-hidden />
          </button>
        </div>
        <ul className="p-2">
          <li>
            <button type="button" onClick={() => go(null)} className="flex min-h-11 w-full items-center gap-2 rounded-lg px-3 text-left text-sm text-muted hover:bg-elev hover:text-fg">
              <ArrowUp className="size-4" aria-hidden />
              Haut de la page
            </button>
          </li>
          {items.map((it) => {
            const here = it.id === current;
            return (
              <li key={it.id}>
                <button
                  type="button"
                  onClick={() => go(it.id)}
                  aria-current={here ? "location" : undefined}
                  className={`flex min-h-11 w-full items-center rounded-lg px-3 py-2 text-left text-sm ${
                    here ? "bg-elev font-medium text-active" : "hover:bg-elev"
                  }`}
                >
                  {it.label}
                </button>
              </li>
            );
          })}
        </ul>
      </dialog>
    </>
  );
}
