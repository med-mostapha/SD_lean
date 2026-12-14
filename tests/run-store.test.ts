import { beforeAll, describe, expect, it } from "vitest";
import { examSession, chapterSession } from "@/lib/quiz/session";
import { validExamRun, type ExamRun } from "@/lib/quiz/exam-run";

// A minimal sessionStorage for the node test environment.
const data = new Map<string, string>();
const storage = {
  get length() {
    return data.size;
  },
  key: (i: number) => [...data.keys()][i] ?? null,
  getItem: (k: string) => data.get(k) ?? null,
  setItem: (k: string, v: string) => void data.set(k, v),
  removeItem: (k: string) => void data.delete(k),
};

let store: typeof import("@/lib/run-store");
beforeAll(async () => {
  (globalThis as unknown as { window: unknown }).window = { sessionStorage: storage };
  store = await import("@/lib/run-store");
});

describe("run-store", () => {
  it("saves, reads and clears a run in sessionStorage", () => {
    store.saveRun("devoir:cc-2024", { start: 5, drafts: { a: "x" } });
    expect(data.get("sdlearn:run:devoir:cc-2024")).toBe('{"start":5,"drafts":{"a":"x"}}');
    expect(store.parseRun(store.readRun("devoir:cc-2024"))).toEqual({ start: 5, drafts: { a: "x" } });
    store.clearRun("devoir:cc-2024");
    expect(store.readRun("devoir:cc-2024")).toBeNull();
    expect(data.has("sdlearn:run:devoir:cc-2024")).toBe(false);
  });

  it("clearRuns removes every key under a prefix, and only those", () => {
    store.saveRun("quiz:tris", { seed: 1 });
    store.saveRun("quiz:tris:1", { k: 0 });
    store.saveRun("quiz:tris:2", { k: 3 });
    store.saveRun("quiz:pointeurs:9", { k: 1 });
    store.clearRuns("quiz:tris:");
    expect(store.readRun("quiz:tris:1")).toBeNull();
    expect(store.readRun("quiz:tris:2")).toBeNull();
    expect(store.readRun("quiz:tris")).not.toBeNull();
    expect(store.readRun("quiz:pointeurs:9")).not.toBeNull();
  });

  it("broken JSON reads as no run", () => {
    expect(store.parseRun("{oops")).toBeNull();
    expect(store.parseRun(null)).toBeNull();
  });
});

describe("resuming a session from its seed", () => {
  it("the same seed rebuilds the same questions", () => {
    expect(examSession(42, ["tris", "pointeurs"], 10).map((q) => q.id)).toEqual(examSession(42, ["tris", "pointeurs"], 10).map((q) => q.id));
    expect(chapterSession(7, "complexite", 10)).toEqual(chapterSession(7, "complexite", 10));
  });

  it("an exam run with an unknown chapter or no chapter is rejected", () => {
    const ok: ExamRun = { seed: 1, startedAt: 2, minutes: 15, n: 10, slugs: ["tris"] };
    expect(validExamRun(ok)).toBe(true);
    expect(validExamRun({ ...ok, slugs: [] })).toBe(false);
    expect(validExamRun({ ...ok, slugs: ["arbres" as never] })).toBe(false);
    expect(validExamRun({ ...ok, seed: NaN })).toBe(false);
  });
});
