const smooth = (): ScrollBehavior =>
  window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth";

/** Move focus to a heading without scrolling (keyboard and screen-reader users follow the jump). */
function focusHeading(target: HTMLElement | null) {
  if (!target) return;
  if (!target.hasAttribute("tabindex")) target.setAttribute("tabindex", "-1");
  target.focus({ preventScroll: true });
}

/**
 * Scroll to a section of the page without adding a step to the browser history:
 * the URL gets the #id (so it can be shared) through replaceState, and "back" still
 * leaves the page in one step. Smooth scroll unless the user asked for reduced motion.
 */
export function jumpTo(id: string) {
  const el = document.getElementById(id);
  if (!el) return;
  el.scrollIntoView({ behavior: smooth(), block: "start" });
  window.history.replaceState(null, "", `#${id}`);
  focusHeading(el.querySelector<HTMLElement>("h2") ?? el);
}

/** Back to the top of the page (the hash is removed, history unchanged). */
export function jumpToTop(root: HTMLElement | null) {
  window.scrollTo({ top: 0, behavior: smooth() });
  window.history.replaceState(null, "", window.location.pathname);
  focusHeading(root?.querySelector<HTMLElement>("h1") ?? null);
}
