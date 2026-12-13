"use client";

import { useSyncExternalStore } from "react";

/** Self-check of the past-paper questions: { [paper slug]: { [question id]: "ok" | "revoir" } }. */
export type SelfCheck = "ok" | "revoir";
export type AnnalesProgress = Record<string, Record<string, SelfCheck>>;

const KEY = "sdlearn:annales";
const EMPTY: AnnalesProgress = {};
const listeners = new Set<() => void>();
let cachedRaw: string | null = null;
let cachedValue: AnnalesProgress = EMPTY;

function read(): AnnalesProgress {
  let raw: string | null = null;
  try {
    raw = localStorage.getItem(KEY);
  } catch {
    return EMPTY;
  }
  if (raw === cachedRaw) return cachedValue;
  cachedRaw = raw;
  try {
    cachedValue = raw ? (JSON.parse(raw) as AnnalesProgress) : EMPTY;
  } catch {
    cachedValue = EMPTY;
  }
  return cachedValue;
}

function write(next: AnnalesProgress) {
  try {
    localStorage.setItem(KEY, JSON.stringify(next));
  } catch {
    /* storage disabled: not saved */
  }
  listeners.forEach((l) => l());
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  const onStorage = (e: StorageEvent) => e.key === KEY && listener();
  window.addEventListener("storage", onStorage);
  return () => {
    listeners.delete(listener);
    window.removeEventListener("storage", onStorage);
  };
}

export function useAnnalesProgress(): AnnalesProgress {
  return useSyncExternalStore(subscribe, read, () => EMPTY);
}

export function setSelfCheck(paper: string, question: string, value: SelfCheck | null) {
  const p = read();
  const entry = { ...(p[paper] ?? {}) };
  if (value === null) delete entry[question];
  else entry[question] = value;
  write({ ...p, [paper]: entry });
}

export function paperStats(p: AnnalesProgress, paper: string, total: number) {
  const e = p[paper] ?? {};
  const vals = Object.values(e);
  return { ok: vals.filter((v) => v === "ok").length, revoir: vals.filter((v) => v === "revoir").length, total };
}
