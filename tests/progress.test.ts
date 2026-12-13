import { describe, expect, it } from "vitest";
import { lessonOf } from "@/content/chapters";
import { chapterPercent, isLessonDone, lessonPercent, lessonsDone, type Progress } from "@/lib/progress";

const quiz = (last: number, total: number) => ({ last, best: last, total, at: 0 });

describe("progression par leçon", () => {
  const bases = lessonOf("pointeurs", "bases"); // 3 parties + QCM

  it("compte les parties et le QCM", () => {
    const p: Progress = { pointeurs: { done: ["adresses", "pointeurs"] } };
    expect(lessonPercent(p, "pointeurs", bases)).toBe(50);
    expect(isLessonDone(p, "pointeurs", bases)).toBe(false);
  });

  it("une leçon avec QCM est terminée quand le QCM est fait", () => {
    const p: Progress = { pointeurs: { done: [], quiz: { bases: quiz(2, 6) } } };
    expect(isLessonDone(p, "pointeurs", bases)).toBe(true);
    expect(lessonPercent(p, "pointeurs", bases)).toBe(25);
  });

  it("une leçon sans QCM est terminée quand toutes ses parties sont faites", () => {
    const intro = lessonOf("tris", "introduction");
    expect(isLessonDone({ tris: { done: ["introduction"] } }, "tris", intro)).toBe(true);
    expect(isLessonDone({}, "tris", intro)).toBe(false);
  });

  it("pourcentage du chapitre et leçons terminées, avec d'anciennes données (sans quiz)", () => {
    const old: Progress = { tris: { done: ["introduction", "selection", "inconnu"] } };
    // tris : 6 parties + 4 QCM = 10 éléments ; 2 faits
    expect(chapterPercent(old, "tris")).toBe(20);
    expect(lessonsDone(old, "tris")).toEqual({ done: 1, total: 6 });
    const p: Progress = { tris: { done: ["introduction", "selection"], quiz: { selection: quiz(4, 4) } } };
    expect(chapterPercent(p, "tris")).toBe(30);
    expect(lessonsDone(p, "tris")).toEqual({ done: 2, total: 6 });
  });
});
