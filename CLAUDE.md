# CLAUDE.md — SD_learn

Guidance for Claude Code when working in this repository.

@AGENTS.md

## Working rules (set by the user, always apply)
- **Never start writing code without the user's explicit permission.** Build one phase at a time, then stop and let the user check the phase before going on.
- Plan first (plan mode) for any new feature; keep this file up to date with the plan.
- **The site must be responsive on phones** (mobile first, 360 px and up). Check every page on a phone-sized screen before calling a phase done.
- All site content (lessons, explanations, QCM, quizzes, UI labels) is in **French**. Code identifiers may be in English; course terms stay in French (tri, pointeur, taille, capacité…).
- The source of truth for the course content is `cours/` (two course PDFs, 2025/2026). Do not modify or move them. Stay faithful to their examples, pseudocode and vocabulary.
- Optional images: may be made/edited with `photocraft-cli` (`/usr/bin/photocraft-cli`: `run`, `convert`, `batch`), exported as `.webp`, stored in `public/assets/` (served at `/assets/...`). Animations stay in code (SVG + motion), not images.

## Project status
- [x] Phase 0 — Plan written in this file
- [x] Phase 1 — Scaffold, theme (dark/light), layout, navigation, home page
- [x] Phase 2 — Step engine + the 4 sorts + comparison page + tests
- [x] Phase 3 — Pointers & arrays chapter
- [x] Phase 4 — Complexity chapter
- [x] Phase 5 — Linked lists & stacks chapter
- [x] Phase 6 — Annales: past devoirs (corrections, animations, mode devoir)
- [x] Phase 7 — QCM bank / quizzes / exam mode / progress
- [x] Phase 8 — Finishing: navigation (where am I / way back), responsive, accessibility, reduced motion, production build

## Plan — SD_learn, an animated Next.js site for learning data structures

### Context
Students in the data structures course (2025/2026) need help with these chapters:
**Complexité**, **Manipulation des tableaux à l'aide d'un pointeur**, **les tris (sélection, insertion, bulles, fusion)**, plus (user's choice) **listes chaînées & piles**.
The source material is `cours/Algorithmes_de_tri.pdf` (34 slides) and `cours/Pointeurs_et_structures_de_données.pdf` (60 slides).
The goal is a very animated site, **all in French**, with a **very dark mode** and a light mode. It shows each step of every algorithm (every iteration of a sort, how a pointer moves through memory) and has QCM and quizzes for practice.


### Stack
- **Next.js 16 (App Router, `cacheComponents` on) + TypeScript + Tailwind CSS v4** (16 was the latest stable release when the project was created, so it replaced the planned 15), scaffolded inside `SD_learn/` (the `cours/` folder stays as it is)
- **motion** (Framer Motion): layout animations (bars and cells moving to their new place on a swap), arrows, page transitions
- **Theme without a library**: an inline script in `<head>` (`src/lib/theme-script.ts`) sets `data-theme` on `<html>` before paint, as the Next.js 16 docs recommend; `useTheme()` in `src/lib/theme.ts`. Default theme is dark; the choice is saved in localStorage (`sdlearn:theme`). next-themes was dropped because React 19 warns about the script tag it renders
- **lucide-react** icons, **shiki** (or prism-react-renderer) to color the C++ code
- **vitest** for unit tests of the algorithm step generators
- No backend: quiz progress and scores are saved in `localStorage`

### Design
- **Very dark mode:** near-black background (`#05060a`), glass-style cards, neon accents (cyan = current element, violet = pointer, amber = comparison, green = sorted, rose = swap), soft glow on the active element
- **Light mode:** clean off-white background with the same color meanings, less saturated
- The same color meanings everywhere, plus a legend on each visualizer
- Respect `prefers-reduced-motion`
- **Responsive on phones is required, not optional.** Build mobile first (360 px wide and up), then tablet and desktop:
  - Navigation: a hamburger menu or bottom bar on phones, a full navbar on desktop
  - Visualizers: on a phone the array cells shrink and wrap, there is no horizontal scrolling, and the player controls sit at the bottom, sticky, with large touch buttons (≥ 44 px), plus swipe left/right for the previous/next step
  - Pseudocode and C++ code: under the animation on a phone (side by side on desktop), font size readable, with an expandable or scrollable code block
  - Comparison page `/tris/comparer`: a 2×2 grid on desktop, stacked or as tabs on a phone
  - Memory diagrams (pointers, `int **T`, linked lists): an SVG that resizes (`viewBox`), and lists become vertical on narrow screens
  - QCM: answer buttons full width, easy to tap
- **Images (optional):** where a picture helps (home hero, chapter covers, an illustration such as cards in a hand for insertion sort, a stack of plates for LIFO), I can make or edit it with `photocraft-cli` (installed at `/usr/bin/photocraft-cli`: `run`, `convert`, `batch`), export it as `.webp` and store it in **`public/assets/`** (Next.js only serves files under `public/`, at the URL `/assets/...`). The animations themselves stay in code (SVG + motion), not in images.

### Core idea: the step engine (reused everywhere)
Each algorithm or scenario is a **generator that returns a list of `Frame`s**:
```ts
type Frame = {
  array: number[];             // état du tableau
  highlights: Record<number, 'compare'|'swap'|'min'|'key'|'sorted'|'pointer'>;
  pointers: { name: string; index: number }[];   // i, j, min, p, k...
  line: number;                // ligne active du pseudo-code
  message: string;             // explication en français de l'étape
  stats: { comparaisons: number; echanges: number; affectations: number };
  extra?: unknown;             // e.g. merge sub-arrays, memory cells, stack
};
```
- `useStepPlayer(frames)` hook + `<PlayerControls>`: ⏮ ◀ ▶/⏸ ▶ ⏭, speed slider, "étape x / n", keyboard shortcuts (space, ←, →)
- `<PseudoCode>`: the course pseudocode (in French), with the active line highlighted, and a **C++** tab
- `<ArrayInput>`: start from the course example, a random array, or the student's own array
- **"Prédis l'étape"** mode: the animation pauses and asks "Quel élément sera échangé ?" / "Où va pointer p ?" before showing the answer

### Pages and content (each lesson = explanation → animated example → mini-QCM)
1. **`/` Accueil**: animated hero, chapter cards with a progress bar, "Commencer"
2. **`/complexite`**
   - Why measure it; counting basic operations (step-by-step counter on a loop)
   - Notations O, Θ, Ω; best, worst and average case
   - **Animated growth curves** 1, log n, n, n log n, n² with an `n` slider, plus an "algorithm race" (how many operations for n = 10, 100, 1000)
   - Selection sort comparisons (n-1)+(n-2)+…+1 = n(n-1)/2, shown visually as a staircase
   - Summary table of the 4 sorts (best/average/worst, in place, stable) and of array operation costs (Θ(1), Θ(taille), Θ(taille−i))
3. **`/pointeurs`**: pointers and arrays
   - Memory as numbered cells; `&var`; `int *p` → `p = &x` → `*p = 5` (**animated arrow + the value in memory changing**)
   - `nullptr`, pointer types, **references** (alias), comparison table pointer vs reference
   - **swap by value / by reference / by pointer**: animated stack frames, showing why the by-value version fails
   - Using `&` and `*` (declaration vs expression), as an interactive mini-game
   - **Pointers and arrays**: `T ≡ &T[0]`, `int *p = T`, **`p+i` / `*(p+i)` / `p++` animated** over the memory addresses (d + i·t, example d=1000, t=4)
   - Passing an array to a function (`annule(int *V, int n)`), shown live
   - `new`/`delete`, `new int[n]`/`delete[]`, **`int **T` 2D matrix** (animated allocation in 2 steps, as on slide 23)
   - Partly filled array **taille / capacité**; animated **insertion and deletion at the start, in the middle and at the end**, with the elements shifting, and the cost shown live
4. **`/tris`**: overview (internal vs external sorts, families) + **`/tris/selection`, `/tris/insertion`, `/tris/bulles`, `/tris/fusion`**
   - Each page: principle → visualizer (**by default the exact course examples**: selection `[10,12,25,30,2,17,4]`, insertion `[10,12,5,30,2,17,4]`, bulles `[12,10,5,30,2,17]` with stopping when no swap happens, fusion with an **animated divide/merge tree** and the temporary array T1) → pseudocode in sync → complexity → advantages and drawbacks → QCM
   - **`/tris/comparer`**: the 4 sorts run side by side on the same array, with live comparison and swap counters
5. **`/listes-piles`**: linked lists & stacks
   - Animated nodes `[val | succ]`, head, insertion/deletion (as in the slides in section 6)
   - **Axioms 1–5**, each with an interactive example (cons, premier, fin, tête, succ)
   - **Stack (pile) LIFO**: animated push/pop (course example 10 → 20 → 30 with `prec`), the call stack of `f(3)`
   - (During implementation I will read slides 34–48 and 52–57, which are images, to copy their exact content.)
6. **`/quiz`**
   - A QCM bank for each chapter (~15–20 questions per chapter, each with an explanation for every answer)
   - **Exam mode**: mixed questions, timer, final score, review of mistakes
   - Interactive question types: QCM, "put the steps in order", "what does this code print", "next state of the array"
   - Best scores and finished chapters saved in localStorage → shown as progress on the home page

### Planned structure
```
src/app/            layout.tsx, page.tsx, complexite/, pointeurs/{bases,parametres,tableaux,dynamique,taille-capacite}/, tris/{selection,insertion,bulles,fusion,comparer}/, listes-piles/, quiz/
src/components/ui/      Navbar, ThemeToggle, Card, Callout, CodeBlock, Tabs, Legend
src/components/player/  useStepPlayer.ts, PlayerControls, PseudoCode, ArrayInput, PredictPrompt
src/components/viz/     ArrayBars, ArrayCells, MemoryGrid, PointerArrow, MergeTree, LinkedListView, StackView, CallStack, GrowthChart
src/components/quiz/    QCM, QuizRunner, OrderSteps, ScoreCard
src/lib/algorithms/     selection.ts, insertion.ts, bubble.ts, merge.ts   (→ Frame[])
src/lib/scenarios/      pointers.ts, arrayOps.ts, linkedList.ts, stack.ts
src/content/quiz/       complexite.ts, pointeurs.ts, tris.ts, listes-piles.ts
src/lib/progress.ts     localStorage
tests/                  algorithms.test.ts
```

### Phases (each phase ends with a check by you)
0. Write `CLAUDE.md` → **wait for permission to code**
1. Scaffold, theme (dark/light), layout, navigation, home page
2. Step engine + the 4 sorts + comparison page + tests
3. Pointers & arrays chapter
4. Complexity chapter
5. Linked lists & stacks chapter
6. Annales (past devoirs; exams from `cours/exams/` later)
7. QCM / quizzes / exam mode / progress
8. Finishing: responsive layout, accessibility, reduced motion, production build

### Verification
- `vitest`: each generator ends on a sorted array, and the **intermediate states match the course slides exactly** (e.g. selection, step 2 = `[2,4,25,30,10,17,12]`; bubble sort stops at pass 5)
- `npm run lint` and `npm run build` with no errors
- `npm run dev`, then go through each page in dark and light mode, and play each animation to the end
- **Phone check on every phase:** test at 360 px, 390 px (phone), 768 px (tablet) and 1280 px+ (desktop) in the browser's device mode, with no horizontal scrolling, readable text and touch targets of 44 px or more; also from a real phone over the local network (`npm run dev -- -H 0.0.0.0`)

## Commands (once scaffolded)
- `npm run dev` — dev server (`npm run dev -- -H 0.0.0.0` to test from a real phone on the LAN)
- `npm run lint` — ESLint
- `npm test` — vitest (algorithm frame generators)
- `npm run build` — production build

## Next.js 16 notes (learned in phase 1)
- Read the bundled docs in `node_modules/next/dist/docs/` before using an API (see AGENTS.md).
- `LayoutProps` / `PageProps` types are generated: run `npx next typegen` (or dev/build) before `tsc`.
- With `cacheComponents`, `usePathname` may suspend: the Navbar is wrapped in `<Suspense>` in the root layout.
- Pages are kept alive with React `<Activity>` (up to 3 routes, hidden with display:none): reset transient UI (menus, dialogs) on navigation (`Link onNavigate`) and use `useId` for DOM ids.
- A string constant imported by a Server Component must not live in a `"use client"` file (it would become a client reference).
- Do not put a `position: fixed` element inside an element with `backdrop-filter` (it becomes the containing block): the phone menu sits outside `<header>`.

## Lesson rules (set by the user after phase 3 — apply to every chapter)
- **Progress per lesson.** Every lesson is declared in `src/content/chapters.ts` (`lessons: { slug, title, href, parts, qcm }`). Parts are marked with `markSectionDone(chapter, partId)` (animation played to the end, game finished…). A lesson with a QCM is "Terminé" once its QCM is answered (any score); without a QCM, once all parts are done. Helpers in `src/lib/progress.ts`: `saveQuizResult`, `quizResult`, `lessonPercent`, `isLessonDone`, `chapterPercent`, `lessonsDone`.
- Each lesson page shows `<LessonStatus chapter lesson />` under its title (parts ✓ / to do + QCM score); the chapter overview lists lessons with `<LessonCard />` (progress bar, ✓ Terminé, QCM score). The home card shows "x / n leçons terminées".
- **QCM = one card** (`src/components/quiz/Qcm.tsx`, props `questions, chapter, lesson`): one question at a time, dots + ‹ › navigation, "Suivant" after each answer, then a result view (score + review). The result is saved in localStorage and shown on the lesson card; on a later visit the card opens on the saved result with "Refaire le QCM".
- **Player controls on top** of every animation (above the visualization, so they never move when it grows); on phones they are sticky under the navbar (`top-16`).
- **Speeds: 0,25× / 0,5× / 1× only** (`SPEEDS`, default 1× = 0.9 s per step). The race page divides by 3 because its steps are tiny.
- **Code is colored like an editor**: `src/lib/highlight.ts` (`tokenize(line, "cpp" | "pseudo")`) + `<CodeText>`; colors are `--tok-*` CSS variables (VS Code Dark+ / Light+). Use `CodePanel`, `CodeBlock` or `Code` — never a raw `<pre>` for code.

## Phase 2 notes (step engine)
- Sort generators live in `src/lib/algorithms/` (`selection.ts`, `insertion.ts`, `bubble.ts`, `merge.ts`, shared `types.ts`, `runSort` in `index.ts`). A `Frame` holds the array as `Slot[]` (items with stable ids, or `null` for an empty slot), marks, pointers, the active pseudo-code line id, a French message, stats, and optionally `key` (insertion), `merge` (T1 + call tree), `checkpoint` (a step from the slides) and `question` (predict mode).
- Lesson content (principle, pseudo-code / C++ listings with line ids, complexity, pros/cons, QCM) is in `src/content/tris.ts`. Code lines are `[lineId | null, text]`; a frame's `line` highlights every line with that id.
- Player: `useStepPlayer` + `usePlayerKeys` (`src/components/player/`). Mount the player with a `key` derived from the input so it resets (no setState in effects).
- Views: `ArrayViz` (boxes, motion `layoutId`, used on lesson pages) and `BarsViz` (race page; explicit x/y/height animation, because shared-layout animations get stuck when frames change every ~60 ms).
- Sort pages are four static folders (`src/app/tris/{selection,insertion,bulles,fusion}`) sharing `SortLessonPage`: `dynamicParams` is not available with Cache Components.
- Bubble sort follows the slide-24 code (always n-1 passes); the "version optimisée" toggle stops after a pass without swaps. Merge sort follows the pseudo-code split `mil = (deb+fin)/2` (4+3 for 7 elements), not the 3+4 drawing of slide 29; the lesson says so.
- Tests: `npm test` (vitest, config `vitest.config.mts`). They check the intermediate arrays against the slides. `@types/node` is pinned to 22 to match Node 22 (vitest peer dependency).
- Grids that contain code (`<pre>`) must use `grid-cols-1` / `min-w-0` on phones, or long lines widen the page.

## Phase 3 notes (pointers & arrays)
- The chapter is split into an overview `/pointeurs` and five lesson pages: `/pointeurs/bases` (adresses, pointeurs, nullptr/types, références), `/pointeurs/parametres` (swap ×3, usage de & et *), `/pointeurs/tableaux` (d + i·t, T ≡ &T[0], p+i, parcours, annule), `/pointeurs/dynamique` (new/delete, new int[n], int **T), `/pointeurs/taille-capacite` (slides 29–33). Lesson list, QCM, tables (slides 12, 16, 33) and prev/next helpers are in `src/content/pointeurs.ts`.
- Scenarios (`src/lib/scenarios/`): `memory.ts` has the `Scene` builder (alloc / set / alias / free / print, then `step()` records a `MemFrame` and detects new / changed / read cells); `pointers.ts` (slides 4–21), `arrays.ts` (pointer over an array `PtrArrayFrame`, and `matriceScenario` → `MatrixFrame`), `arrayOps.ts` (taille / capacité, insert / delete / read, `costOf`). Tests in `tests/pointeurs.test.ts`. The array examples use slide 28: `int T[4] = {10, 20, 30, 40}`, d = 1000, t = 4.
- Player pieces shared by all chapters: `ScenarioPlayer` (generic over the frame type: animation slot, message + expression, C++ `CodeBlock`, cout console, predict toggle, `autoplay`), `useSwipe`, `ui/Toggle`, `ui/Lesson` (`LessonShell`, `Section`, `Prose`, `Retenir`, `Code`, `C`). `useStepPlayer` is generic (`StepFrame`).
- Several players on one page: global keyboard shortcuts are off (`keys` prop); ← / → work while focus is inside a player.
- `MemoryView` draws pointer arrows in an SVG layer measured from the cells (`offsetLeft/Top`, so enter transforms are ignored) inside a `ResizeObserver` callback (no setState directly in an effect). Names sit above the boxes so two regions fit side by side at 360 px.
- motion's `pathLength` animation overrides `stroke-dasharray`: dashed arrows (dangling / freed) only fade in.

## Phase 4 notes (complexity)
- Overview `/complexite` + three lessons: `/complexite/compter` (pourquoi mesurer, boucle simple / imbriquée, escalier du tri par sélection, slide 11), `/complexite/notations` (O / Ω / Θ on f(n) = 3n² + 10n + 20 with c = 3, 5 and n₀ = 7; meilleur / moyen / pire cas counted by the real sorts; course cost examples), `/complexite/croissance` (growth curves, algorithm race at 10⁹ op/s, summary tables reused from `tris.ts` and `pointeurs.ts`). Lesson intros + QCM in `src/content/complexite.ts`.
- Scenario `src/lib/scenarios/complexite.ts`: `countLoop(kind, n)` → `CountFrame[]` (simple / double / triangle), `growth` functions, `formatDuration` (French decimal comma), `caseArray` (seeded, deterministic). Tests in `tests/complexite.test.ts` (n(n-1)/2, best/worst cases of the sorts).
- The slides use O(n²), O(n log n), Θ(1) without defining them: the formal definitions are marked on the page as a complement to the course.
- Charts: `src/components/viz/LineChart.tsx` (drawn at real pixel width with a ResizeObserver, 2 px lines, legend + direct end labels, hover/tap crosshair tooltip, "Voir les valeurs dans un tableau"). Series colors are the CSS variables `--series-1..5` (validated categorical palette, separate light / dark steps); they are only for chart identity, never for the course color meanings.


## Phase 5 notes (linked lists & stacks)
- Overview `/listes-piles` + four lessons: `/listes-piles/listes` (slides 34–37: définition, nœud [val | suiv], schéma mémoire 1000…4000, struct Place, cons + parcours animations), `/listes-piles/operations` (slides 38–48: the 7 operations on L = [10, 20, 30], the 5 axioms checked on the slide examples, ListeVide / Contenu / succ / Fin pseudo-code), `/listes-piles/piles` (slides 49–53: LIFO push/pop 10, 5, 7; the 8-step example → 17, 100, VRAI; call stack f(3) → f(0); free stack lab), `/listes-piles/implementation` (slides 54–60: struct with prec, tables 55–56, pileVide / empiler, push 10, 20, 30 with `nouveau` and `p`). Content + QCM in `src/content/listes.ts`.
- Not on the slides, marked on the page: `cons` is animated with the same steps as `empiler` (slide 57) using `suiv`; `dépiler` is a "complément".
- Scenarios: `src/lib/scenarios/linkedList.ts` (`ListScene` builder → `ListFrame`: nodes in chain order, pointer variables, marks, written cell; `consScenario`, `parcoursScenario`, `applyListOp`, `ax` (axioms), `empilerScenario`, `depilerScenario`), `src/lib/scenarios/stack.ts` (`StackFrame`; `lifoScenario`, `pileExempleScenario`, `callStackScenario`, `stackOp`). Tests in `tests/listes-piles.test.ts` (slide values, every link points at the next displayed node).
- Views: `components/listes/ListView` (vertical chain on phones, horizontal from md; addresses, pointer tags, pointer variables with the address they hold), `StackView` (bottom-up pile, sommet label, popped item leaves upwards), `ListOpsLab`, `Axioms`, `StackLab`, `Scenarios` (`ListScenario`, `StackScenario`).
- `ScenarioPlayer` / `CodeBlock` / `Code` take `lang` ("cpp" | "pseudo"); the highlighter knows NULL, typedef, Place / Liste / Pile and Entrée / Sortie / Alors.

## Phase 6 notes (annales)
- Sources: `cours/devoirs/` (CC 2023-2024 subject + official correction, CC 2024-2025 subject without correction); exams will come in `cours/exams/`. The PDFs are scans: statements are **retyped**. **Never show scans, handwriting or full student names** (the CC-25 student is "Aicha Ahmed", `CC25_NOM`).
- Content model `src/content/annales/types.ts`: `Annale` → `Exercise` → `AQuestion` (`prompt`, `hint`, `official`, `fixed: { why, solution }`, `proposed`, `demo`, `review`), made of `Block`s (p / code / list / table / out / note / figure; inline code between backticks). One file per paper (`cc-2024.ts`, `cc-2025.ts`), listed in `index.ts`. **Adding a paper = one content file + one static folder `src/app/annales/<slug>/page.tsx`** rendering `<AnnalePage a={annale(slug)} />`; `kind: "examen"` puts it in the "Examens" group of `/annales`.
- Corrections: tab "Corrigé officiel" (with a warning when a fix exists), "Version corrigée" (the official one has a mistake: CC-24 ex 2 lines 2–3, ex 3c), "Corrigé proposé (non officiel)" when there is no correction. Proposed C++ was compiled and fuzz-tested with g++.
- Scenarios `src/lib/scenarios/annales/`: `structs.ts` (StructFrame, the two "qu'affiche" programs; outputs checked with g++), `ldc.ts` (sorted doubly-linked insertion: fixed version vs replay of the official code, 4 cases), `pileGenre.ts` (Tri_par_Genre2 with P1 / P3 / P2), `ldcCirculaire.ts` (sorted circular doubly list with tête / Mil / parité: parité = 1 when n is even, Mil at rank ⌊(n−1)/2⌋, O(1) Mil update), `football.ts` (bonus ex 5 helpers, assumptions written on the page). `countLoop("inclusif")` is the j ≤ i loop (n(n+1)/2). Tests in `tests/annales.test.ts`.
- `ListView` handles doubly linked (`prev` in the nodes: prec | val | suiv, ⇄ arrows) and circular lists (caption under the chain); mark `lost` = node no longer reachable.
- Components `src/components/annales/`: `AnnalePage` (header, Mode devoir: countdown, hints / corrections / animations hidden, drafts; "Terminer" reveals them), `QuestionCard` (self-check Réussi / À revoir), `Demos`, `StructView`, `CircularLab`, `Figures` (figures redrawn, never scanned), `Blocks`, `PaperCard`. Self-check progress: `src/lib/annales-progress.ts` (localStorage `sdlearn:annales`).

## Phase 7 notes (quiz)
- Question model `src/lib/quiz/types.ts`: `QuizQuestion` = `qcm` | `order` (`steps` in a right order; optional `before: [a, b][]` when several orders are right) | `output` (options = printed lines) | `array` (next state, options drawn as cells) | `number` (typed integer). `isComplete` / `isCorrect` do the scoring. Text fields go through `<Rich>` (`src/components/ui/Rich.tsx`): `code` between backticks, and `P->suiv` tokens are shown as unbreakable code.
- Bank `src/content/quiz/bank.ts`: the lesson QCMs (78, id `chapitre:leçon:index`, built by `lessonQuestion` in `src/lib/quiz/lesson.ts`) + hand-written questions in `src/content/quiz/<chapitre>.ts` (order / output / qcm with code). **To add a question: append it to the chapter file with a unique id.** Every `output` snippet must be compiled with g++ and give the listed answer.
- Generated questions `src/lib/quiz/generate.ts` (pure, seeded with `seeded` from `scenarios/complexite.ts`): next state of a sort (`sortStates` = input + every `checkpoint` frame of `runSort`), loop counts (`loopTotal`), comparisons n(n-1)/2, addresses d + 4i, shifts in taille / capacité, stack sequences. Sessions `src/lib/quiz/session.ts` (`chapterSession`, `examSession`): about a third generated, at least two interactive questions; the seed is drawn in the click handler.
- UI `src/components/quiz/`: `QuizRunner` (one card; `practice` = feedback after each answer, `exam` = changeable answers, sticky countdown, correction at the end; result with score per chapter and review), `Items` (ChoiceItem, OrderItem = tap to place, NumberItem), `QuizChapterPage`, `ExamPage`, `QuizHub` (chapter cards, exam history, "Mes erreurs"). The lesson `Qcm` renders through `QuizRunner`.
- Progress `src/lib/quiz-progress.ts` (localStorage `sdlearn:quiz`): best / last % per chapter (shown on `/quiz` and on the home cards), last 5 exams, last 20 mistakes (whole questions; a right answer removes one). Lesson QCMs still save to `sdlearn:progress` and also feed the mistakes.
- Body text has `font-variant-ligatures: none`: the sans font drew `->` as an arrow.

## Phase 8 notes (navigation and finishing)
- `locate(pathname)` in `src/content/sitemap.ts` (pure, tested in `tests/sitemap.test.ts`) gives the section, the breadcrumb trail from Accueil and the lesson position (index / count / prev / next). `subPages(href)` lists a section's pages for the phone menu (lessons carry their chapter for the ✓).
- `<Breadcrumbs>`: "‹ Parent" on phones, full trail from 640 px. Lessons show "Leçon i sur n" with ‹ › at the top.
- Navbar on phones / tablets: the current section next to the logo; the menu opens the current section's pages (✓ = lesson done, current page highlighted), focus starts on the current page, Tab stays in header + menu, Escape closes and gives focus back to the button.
- "Plan de la page" (`src/components/ui/PagePlan.tsx`): a bottom-right button, shown after 480 px of scroll, opens a native modal `<dialog>` listing every `section[data-plan]` inside the closest `[data-plan-root]` (read on click, current section marked). `ui/Lesson` `Section`, the sort pages and the annale exercises set `data-plan`; their roots have `pb-24` so the button never covers the last link.
- In-page jumps use `jumpTo(id)` / `jumpToTop(root)` from `src/lib/jump.ts`: `history.replaceState` (no new history entry, "back" leaves the page in one step), smooth scroll unless reduced motion, focus moved to the heading. Never use a plain `href="#…"` for in-page navigation.
- Work in progress is kept for the browser tab in `src/lib/run-store.ts` (sessionStorage `sdlearn:run:<key>`, memory fallback; `useRun(key, valid)` is hydration-safe through `useSyncExternalStore`; `saveRun` / `clearRun` / `clearRuns(prefix)`). Keys: `examen` (`ExamRun` in `src/lib/quiz/exam-run.ts`: seed, startedAt, minutes, n, slugs), `quiz:<chapitre>` (seed), `devoir:<slug>` (start, took, drafts). Questions are rebuilt from the seed. `QuizRunner persist="<key>:<seed>"` saves answers / locked / position / finished; only for a runner mounted after hydration (the lesson QCMs are not saved). Timers use the real clock: an exam or devoir left open ends at its limit; the saved exam duration is capped at the limit. `/quiz` shows "Reprendre l'examen" while one is running.
- 404 / errors: `src/app/not-found.tsx` (inside the root layout; `NotFoundHelp` in `<Suspense>` reads the path and shows `suggest(path)` from the sitemap: a typo within edit distance ≤ 3, accents ignored, else the deepest section the path starts with; plus "Page précédente" and `SiteLinks`, every lesson). `src/app/error.tsx` uses the Next 16 `retry()` prop (not `reset`); do not name the component `Error` (it would shadow the global used by `instanceof`). `global-error.tsx` has its own `<html lang="fr">` and imports `globals.css`. The footer lists every section.
- `tests/sitemap.test.ts` scans `src/app` for every `page.tsx`: **a new page must be added to the sitemap** (`allPages()` / `locate()`), or the test fails.
- Contrast: every text color token is ≥ 4.5:1 on `--bg`, `--bg-elev` and `--card` in both themes. Light mode uses the 700 shades (`--active #0e7490`, `--cmp #b45309`, `--swp #be123c`, `--ok #047857`) because the colors are also fills under `text-bg`. Check any new color with the WCAG formula before using it as text.
- Touch targets ≥ 44 px also from 640 px up (tablets): breadcrumb links, speed buttons (`min-h-11 min-w-11`), "Revoir" links. Links inside a sentence are exempt.
- Headings never skip a level (h2 → h3). Labels inside a diagram (memory regions) are `<p>`, not headings.
- Reduced motion: CSS rule in `globals.css` + `MotionConfig reducedMotion="user"` + `jumpTo`; checked at runtime (0 running animations after a step, 6–12 without).
- `Providers` re-applies the saved theme in a layout effect (`applySavedTheme`): when React renders the document again on the client (after a server-render error), `<html>` would otherwise fall back to `data-theme="dark"`.

## Link preview & analytics
- Link preview: `src/app/opengraph-image.png` (1200 × 630, ~70 KB) + `opengraph-image.alt.txt`, inherited by every page. Its source is `scripts/og/og.html` (site dark theme, Geist fonts from `node_modules/next`, a real selection-sort step of the course array). To change it: edit the HTML, then `node scripts/og/render.mjs` (headless Chrome renders it, `photocraft-cli convert` writes the PNG; the script stops if a font is missing or the content overflows).
- `openGraph` (fr_FR, website) and `twitter: summary_large_image` are in the root `metadata`. **No `metadataBase`**: on Vercel, Next.js uses `VERCEL_PROJECT_PRODUCTION_URL` for the absolute image URL; the build notice about it is expected (locally it says localhost).
- Visitor count: Vercel Web Analytics, `<Analytics />` from `@vercel/analytics/next` at the end of `<body>` under `<Suspense>`. It must be enabled in the Vercel project (Analytics tab). Off Vercel, `/_vercel/insights/script.js` gives a 404 in the console: expected.

Phase 8 sweep (to repeat before a release): every page at 360 px dark, 768 px dark and 1280 px light. Each page is scrolled through, then checked for console errors and warnings, horizontal overflow, controls without an accessible name, duplicate ids, exactly one `<h1>`, heading skips, images without alt, and (below 800 px) touch targets under 44 px. The only accepted results are the sr-only skip link and the 404 response logged on the 404 page.
Phone/desktop screenshots are taken with headless Chrome over CDP (`google-chrome` is installed): widths 360, 390, 768, 1280, dark and light, plus a check that `scrollWidth <= innerWidth` (no horizontal scroll). Scroll slowly through the page first so `whileInView` animations run.

## Conventions
- Algorithms and scenarios are pure functions returning `Frame[]` (in `src/lib/`); components only render frames. Never put algorithm logic inside a component.
- Every generator gets a vitest test that checks the final state and the intermediate states from the course slides.
- Colors have one meaning everywhere: cyan = current, violet = pointer, amber = comparison, rose = swap, green = sorted. They are CSS variables in `src/app/globals.css` (`--active`, `--ptr`, `--cmp`, `--swp`, `--ok`), exposed to Tailwind as `bg-active`, `text-ptr`, `bg-cmp`, `bg-swp`, `text-ok`; base tokens `bg`, `elev`, `card`, `line`, `fg`, `muted`. Utility classes: `.glass` (card), `.glow` (neon glow in dark mode), `.text-gradient`, `.bg-lab` (fixed grid background).
- Chapter metadata (titles, sections used for progress) lives in `src/content/chapters.ts`; progress in localStorage via `src/lib/progress.ts` (`useProgress`, `markSectionDone`, `saveBestScore`).
- Use `motion` `layout` / `layoutId` for moving elements; wrap animations so `prefers-reduced-motion` disables them.
- Touch targets ≥ 44 px; no horizontal scroll at 360 px; SVG diagrams use `viewBox` to scale.
- Never write the teacher's name anywhere (site, docs, commits). Refer to "le cours" / "the course" only.
- No "AI-generated" look: no colored glow shadows, no gradient text, no decorative pill badges or radial color blobs, no generic grids of icon + title + text cards. Solid surfaces, thin borders, plain typography; color is reserved for meaning in the visualizations.
