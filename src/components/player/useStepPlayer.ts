"use client";

import { useCallback, useEffect, useState } from "react";
import type { Question } from "@/lib/algorithms/types";

/** Anything the player can step through: sort frames, memory frames... */
export type StepFrame = { question?: Question };

/** Playback speeds: slower is better for learning (1× = one step every 0.9 s). */
export const SPEEDS = [
  { label: "0,25×", ms: 3600 },
  { label: "0,5×", ms: 1800 },
  { label: "1×", ms: 900 },
];
export const DEFAULT_SPEED = SPEEDS.length - 1;

export type StepPlayer<F extends StepFrame = StepFrame> = ReturnType<typeof useStepPlayer<F>>;

/**
 * Plays a list of frames. Mount it with a `key` that changes with the input so
 * the state resets (no setState in effects).
 * With `predict` on, going past a frame that has a question first asks it.
 */
export function useStepPlayer<F extends StepFrame>(frames: F[], opts: { predict?: boolean; autoplay?: boolean } = {}) {
  const [index, setIndex] = useState(0);
  const [playing, setPlaying] = useState(opts.autoplay ?? false);
  const [speed, setSpeed] = useState(DEFAULT_SPEED);
  /** Index of the frame whose question is being asked, or null. */
  const [asking, setAsking] = useState<number | null>(null);
  /** Answers given, by frame index. */
  const [answers, setAnswers] = useState<Record<number, number>>({});

  const lastIndex = frames.length - 1;
  const atEnd = index >= lastIndex;

  const next = useCallback(() => {
    if (asking !== null || index >= lastIndex) return;
    const q = frames[index]?.question;
    if (opts.predict && q && answers[index] === undefined) {
      setAsking(index);
      setPlaying(false);
      return;
    }
    setIndex(index + 1);
  }, [asking, index, lastIndex, frames, opts.predict, answers]);

  const prev = useCallback(() => {
    setAsking(null);
    setIndex((i) => Math.max(0, i - 1));
  }, []);

  const goTo = useCallback(
    (i: number) => {
      setAsking(null);
      setPlaying(false);
      setIndex(Math.max(0, Math.min(lastIndex, i)));
    },
    [lastIndex],
  );

  const toggle = useCallback(() => {
    if (asking !== null) return;
    if (atEnd) {
      setIndex(0);
      setPlaying(true);
      return;
    }
    setPlaying((p) => !p);
  }, [asking, atEnd]);

  const answer = useCallback(
    (choice: number) => {
      if (asking === null) return;
      setAnswers((a) => ({ ...a, [asking]: choice }));
    },
    [asking],
  );

  /** After the feedback, go on to the next frame. */
  const resume = useCallback(() => {
    if (asking === null) return;
    setAsking(null);
    setIndex((i) => Math.min(lastIndex, i + 1));
  }, [asking, lastIndex]);

  // Auto-play: one frame per tick.
  useEffect(() => {
    if (!playing) return;
    if (atEnd) {
      const t = setTimeout(() => setPlaying(false), 0);
      return () => clearTimeout(t);
    }
    const t = setTimeout(next, SPEEDS[speed].ms);
    return () => clearTimeout(t);
  }, [playing, atEnd, next, speed, index]);

  return {
    frames,
    frame: frames[index],
    index,
    lastIndex,
    atEnd,
    playing,
    speed,
    setSpeed,
    next,
    prev,
    goTo,
    toggle,
    asking,
    answers,
    answer,
    resume,
    reset: () => goTo(0),
    end: () => goTo(lastIndex),
  };
}

/** Space = play/pause, ←/→ = previous/next step (ignored while typing). */
export function usePlayerKeys(p: Pick<StepPlayer, "toggle" | "next" | "prev">, enabled = true) {
  const { toggle, next, prev } = p;
  useEffect(() => {
    if (!enabled) return;
    const onKey = (e: KeyboardEvent) => {
      const el = e.target as HTMLElement | null;
      if (el && (el.isContentEditable || ["INPUT", "TEXTAREA", "SELECT"].includes(el.tagName))) return;
      if (e.altKey || e.ctrlKey || e.metaKey) return;
      if (e.key === " " && el?.tagName !== "BUTTON") {
        e.preventDefault();
        toggle();
      } else if (e.key === "ArrowRight") {
        next();
      } else if (e.key === "ArrowLeft") {
        prev();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [toggle, next, prev, enabled]);
}
