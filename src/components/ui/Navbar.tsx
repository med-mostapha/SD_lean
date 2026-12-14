"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { Check, Menu, X } from "lucide-react";
import { navLinks } from "@/content/chapters";
import { locate, subPages } from "@/content/sitemap";
import { isLessonDone, useProgress } from "@/lib/progress";
import { Logo } from "./Logo";
import { ThemeToggle } from "./ThemeToggle";

function isActive(pathname: string, href: string) {
  return href === "/" ? pathname === "/" : pathname.startsWith(href);
}

const FOCUSABLE = 'a[href], button:not([disabled]), [tabindex]:not([tabindex="-1"])';

export function Navbar() {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const close = () => setOpen(false);
  const section = locate(pathname).section;
  const progress = useProgress();
  const headerRef = useRef<HTMLElement>(null);
  const menuRef = useRef<HTMLDivElement>(null);
  const buttonRef = useRef<HTMLButtonElement>(null);

  // While the phone menu is open: lock page scroll, start focus on the current page,
  // keep Tab inside the header + menu, close with Escape (focus back on the button).
  useEffect(() => {
    if (!open) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const menu = menuRef.current;
    const current = menu?.querySelector<HTMLElement>('[aria-current="page"]') ?? menu?.querySelector<HTMLElement>(FOCUSABLE);
    current?.focus({ preventScroll: true });
    current?.scrollIntoView({ block: "nearest" });

    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setOpen(false);
        buttonRef.current?.focus();
        return;
      }
      if (e.key !== "Tab") return;
      const items = [headerRef.current, menuRef.current].flatMap((el) =>
        el ? [...el.querySelectorAll<HTMLElement>(FOCUSABLE)].filter((x) => x.offsetParent !== null) : [],
      );
      if (!items.length) return;
      const first = items[0];
      const last = items[items.length - 1];
      const k = items.indexOf(document.activeElement as HTMLElement);
      if (k === -1) {
        e.preventDefault();
        first.focus();
      } else if (e.shiftKey && k === 0) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && k === items.length - 1) {
        e.preventDefault();
        first.focus();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = prev;
      window.removeEventListener("keydown", onKey);
    };
  }, [open]);

  return (
    <>
      <header ref={headerRef} className="sticky top-0 z-50 border-b border-line bg-bg/75 backdrop-blur-xl">
        <nav
          aria-label="Navigation principale"
          className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-4 px-4 sm:px-6"
        >
          <div className="flex min-w-0 items-center">
            <Logo onNavigate={close} />
            {/* Where am I, on phones and tablets (the desktop bar shows the active link) */}
            {section && (
              <>
                <span aria-hidden className="mx-2 shrink-0 text-muted lg:hidden">
                  /
                </span>
                <Link
                  href={section.href}
                  onNavigate={close}
                  className="flex min-h-11 min-w-0 items-center text-sm font-medium text-fg lg:hidden"
                >
                  <span className="truncate">{section.label}</span>
                </Link>
              </>
            )}
          </div>

          {/* Desktop links */}
          <ul className="hidden items-center gap-1 lg:flex">
            {navLinks.map((l) => {
              const active = isActive(pathname, l.href);
              return (
                <li key={l.href}>
                  <Link
                    href={l.href}
                    aria-current={active ? "page" : undefined}
                    className={`relative rounded-lg px-3 py-2 text-sm font-medium transition-colors ${
                      active ? "text-fg" : "text-muted hover:text-fg"
                    }`}
                  >
                    {active && (
                      <motion.span
                        layoutId="nav-pill"
                        className="glass absolute inset-0 -z-10 rounded-lg"
                        transition={{
                          type: "spring",
                          stiffness: 400,
                          damping: 32,
                        }}
                      />
                    )}
                    {l.label}
                  </Link>
                </li>
              );
            })}
          </ul>

          <div className="flex shrink-0 items-center gap-2">
            <ThemeToggle />
            <button
              ref={buttonRef}
              type="button"
              onClick={() => setOpen((o) => !o)}
              aria-expanded={open}
              aria-controls="mobile-menu"
              aria-label={open ? "Fermer le menu" : "Ouvrir le menu"}
              className="glass grid size-11 place-items-center rounded-xl lg:hidden"
            >
              {open ? <X className="size-5" /> : <Menu className="size-5" />}
            </button>
          </div>
        </nav>
      </header>

      {/* Phone / tablet menu: outside <header>, whose backdrop-filter would trap a fixed child */}
      <AnimatePresence>
        {open && (
          <motion.div
            ref={menuRef}
            id="mobile-menu"
            initial={{ opacity: 0, y: -12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -12 }}
            transition={{ duration: 0.2 }}
            className="fixed inset-x-0 bottom-0 top-16 z-40 overflow-y-auto bg-bg lg:hidden"
          >
            <ul className="mx-auto flex max-w-6xl flex-col gap-1 p-4">
              {navLinks.map((l, i) => {
                const active = isActive(pathname, l.href);
                const here = pathname === l.href;
                const subs = l.href !== "/" && l.href === section?.href ? subPages(l.href) : [];
                return (
                  <motion.li
                    key={l.href}
                    initial={{ opacity: 0, x: -16 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: 0.03 * i }}
                  >
                    <Link
                      href={l.href}
                      onNavigate={close}
                      aria-current={here ? "page" : undefined}
                      className={`flex min-h-12 items-center rounded-xl px-4 text-base font-medium ${
                        active ? "glass text-active" : "text-fg"
                      }`}
                    >
                      {l.label}
                    </Link>
                    {subs.length > 0 && (
                      <ul aria-label={`Pages de ${l.label}`} className="my-1 ml-6 border-l border-line pl-2">
                        {subs.map((p) => {
                          const cur = pathname === p.href;
                          const done = p.lesson && isLessonDone(progress, p.lesson.chapter, p.lesson.lesson);
                          return (
                            <li key={p.href}>
                              <Link
                                href={p.href}
                                onNavigate={close}
                                aria-current={cur ? "page" : undefined}
                                className={`flex min-h-11 items-center justify-between gap-3 rounded-lg px-3 text-sm ${
                                  cur ? "bg-card font-medium text-active" : "text-muted hover:text-fg"
                                }`}
                              >
                                <span>{p.label}</span>
                                {done && (
                                  <span className="flex shrink-0 items-center text-ok">
                                    <Check className="size-4" aria-hidden />
                                    <span className="sr-only">(terminée)</span>
                                  </span>
                                )}
                              </Link>
                            </li>
                          );
                        })}
                      </ul>
                    )}
                  </motion.li>
                );
              })}
            </ul>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}

/** Same bar without active-link logic, shown while the pathname is not known yet. */
export function NavbarFallback() {
  return (
    <header className="sticky top-0 z-50 h-16 border-b border-line bg-bg/75 backdrop-blur-xl" />
  );
}
