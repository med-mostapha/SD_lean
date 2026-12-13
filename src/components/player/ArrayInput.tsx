"use client";

import { useId, useState } from "react";

export const MAX_LEN = 12;

export function parseArray(text: string): { values?: number[]; error?: string } {
  const parts = text.split(/[\s,;]+/).filter(Boolean);
  if (parts.length < 2) return { error: "Écris au moins 2 nombres, séparés par des virgules." };
  if (parts.length > MAX_LEN) return { error: `${MAX_LEN} nombres au maximum pour que l'animation reste lisible.` };
  const values = parts.map(Number);
  if (values.some((v) => !Number.isInteger(v))) return { error: "Uniquement des nombres entiers (ex. 10, 12, 5)." };
  if (values.some((v) => v < -99 || v > 999)) return { error: "Les nombres doivent être entre -99 et 999." };
  return { values };
}

function random(n: number) {
  return Array.from({ length: n }, () => 1 + Math.floor(Math.random() * 40));
}

/** Choose the array: the course example, random, sorted, reversed, or your own. */
export function ArrayInput({
  example,
  value,
  onChange,
}: {
  example: number[];
  value: number[];
  onChange: (v: number[]) => void;
}) {
  const id = useId();
  const [text, setText] = useState(value.join(", "));
  const [error, setError] = useState<string | null>(null);

  const set = (v: number[]) => {
    setText(v.join(", "));
    setError(null);
    onChange(v);
  };
  const n = example.length;
  const presets: [string, () => number[]][] = [
    ["Exemple du cours", () => example],
    ["Aléatoire", () => random(n)],
    ["Déjà trié", () => [...example].sort((a, b) => a - b)],
    ["Ordre inverse", () => [...example].sort((a, b) => b - a)],
  ];

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap gap-2">
        {presets.map(([label, make]) => (
          <button
            key={label}
            type="button"
            onClick={() => set(make())}
            className="min-h-10 rounded-lg border border-line px-3 text-sm text-fg transition-colors hover:border-muted"
          >
            {label}
          </button>
        ))}
      </div>
      <form
        className="flex gap-2"
        onSubmit={(e) => {
          e.preventDefault();
          const r = parseArray(text);
          if (r.error) setError(r.error);
          else set(r.values!);
        }}
      >
        <label htmlFor={id} className="sr-only">
          Mon tableau
        </label>
        <input
          id={id}
          value={text}
          onChange={(e) => setText(e.target.value)}
          inputMode="text"
          placeholder="ex. 10, 12, 5, 30"
          aria-invalid={error ? true : undefined}
          aria-describedby={error ? `${id}-err` : undefined}
          className="min-h-11 min-w-0 flex-1 rounded-lg border border-line bg-elev px-3 font-mono text-sm text-fg placeholder:text-muted"
        />
        <button type="submit" className="min-h-11 shrink-0 rounded-lg bg-fg px-4 text-sm font-semibold text-bg">
          Trier
        </button>
      </form>
      {error && (
        <p id={`${id}-err`} className="text-sm text-swp">
          {error}
        </p>
      )}
    </div>
  );
}
