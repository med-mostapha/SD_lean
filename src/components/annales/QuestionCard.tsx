"use client";

import Link from "next/link";
import { useId, useState } from "react";
import type { AQuestion } from "@/content/annales/types";
import { setSelfCheck, type SelfCheck } from "@/lib/annales-progress";
import { Blocks, Rich } from "./Blocks";
import { Demo } from "./Demos";

type Tab = "official" | "fixed" | "proposed";

function tabsOf(q: AQuestion): { id: Tab; label: string }[] {
  const t: { id: Tab; label: string }[] = [];
  if (q.official) t.push({ id: "official", label: "Corrigé officiel" });
  if (q.fixed) t.push({ id: "fixed", label: "Version corrigée" });
  if (q.proposed) t.push({ id: "proposed", label: q.official ? "Explication (non officielle)" : "Corrigé proposé (non officiel)" });
  return t;
}

const btn = "min-h-11 rounded-lg border px-3 text-sm font-medium transition-colors";

/** One question of a past paper: statement, hint, corrections, animation, self-check. */
export function QuestionCard({
  paper,
  q,
  locked,
  check,
  draft,
  onDraft,
  showDraft,
}: {
  paper: string;
  q: AQuestion;
  /** Mode devoir in progress: hints, corrections and animations are hidden. */
  locked: boolean;
  check?: SelfCheck;
  draft: string;
  onDraft: (v: string) => void;
  showDraft: boolean;
}) {
  const tabs = tabsOf(q);
  const [hint, setHint] = useState(false);
  const [open, setOpen] = useState(false);
  const [tab, setTab] = useState<Tab>(tabs[0]?.id ?? "proposed");
  const [demo, setDemo] = useState(false);
  const ids = useId();

  return (
    <article className="glass min-w-0 rounded-xl p-4 sm:p-5" aria-labelledby={`${ids}-t`}>
      <div className="flex flex-wrap items-start justify-between gap-2">
        <h3 id={`${ids}-t`} className="font-semibold">
          {q.label ? `Question ${q.label}` : "Question"}
        </h3>
        {check && (
          <span className={`rounded-md border px-2 py-0.5 text-xs ${check === "ok" ? "border-ok text-ok" : "border-line text-muted"}`}>
            {check === "ok" ? "✓ Réussi" : "À revoir"}
          </span>
        )}
      </div>
      <div className="mt-2">
        <Blocks blocks={q.prompt} />
      </div>

      {showDraft && (
        <label className="mt-4 block">
          <span className="text-xs text-muted">Ta réponse (brouillon, non enregistré)</span>
          <textarea
            value={draft}
            onChange={(e) => onDraft(e.target.value)}
            readOnly={!locked}
            rows={locked ? 5 : Math.min(12, Math.max(3, draft.split("\n").length))}
            spellCheck={false}
            className="mt-1 block w-full rounded-lg border border-line bg-bg px-3 py-2 font-mono text-[13px] leading-6"
          />
        </label>
      )}

      {!locked && (
        <>
          <div className="mt-4 flex flex-wrap gap-2">
            {q.hint && (
              <button type="button" aria-expanded={hint} onClick={() => setHint(!hint)} className={`${btn} ${hint ? "border-fg" : "border-line hover:border-muted"}`}>
                Indice
              </button>
            )}
            {tabs.length > 0 && (
              <button type="button" aria-expanded={open} onClick={() => setOpen(!open)} className={`${btn} ${open ? "border-fg" : "border-line hover:border-muted"}`}>
                {open ? "Masquer le corrigé" : "Voir le corrigé"}
              </button>
            )}
            {q.demo && (
              <button type="button" aria-expanded={demo} onClick={() => setDemo(!demo)} className={`${btn} ${demo ? "border-fg" : "border-line hover:border-muted"}`}>
                {demo ? "Masquer l'animation" : "Voir l'animation"}
              </button>
            )}
          </div>

          {hint && q.hint && (
            <p className="mt-3 max-w-3xl rounded-lg border border-line border-l-4 border-l-cmp bg-elev px-3 py-2 text-sm leading-relaxed">
              <span className="font-semibold">Indice : </span>
              <Rich text={q.hint} />
            </p>
          )}

          {open && tabs.length > 0 && (
            <div className="mt-4 min-w-0">
              {tabs.length > 1 && (
                <div role="tablist" aria-label="Corrigés" className="flex flex-wrap gap-1 border-b border-line">
                  {tabs.map((t) => (
                    <button
                      key={t.id}
                      id={`${ids}-${t.id}`}
                      type="button"
                      role="tab"
                      aria-selected={tab === t.id}
                      aria-controls={`${ids}-panel`}
                      onClick={() => setTab(t.id)}
                      className={`-mb-px min-h-11 border-b-2 px-3 text-sm font-medium ${tab === t.id ? "border-fg text-fg" : "border-transparent text-muted hover:text-fg"}`}
                    >
                      {t.label}
                    </button>
                  ))}
                </div>
              )}
              <div id={`${ids}-panel`} role={tabs.length > 1 ? "tabpanel" : undefined} aria-labelledby={tabs.length > 1 ? `${ids}-${tab}` : undefined} className="space-y-3 pt-4">
                {tabs.length === 1 && <p className="text-sm font-semibold">{tabs[0].label}</p>}
                {tab === "official" && q.official && (
                  <>
                    {q.fixed && (
                      <p className="max-w-3xl rounded-lg border border-swp/60 bg-swp/10 px-3 py-2 text-sm">
                        Ce corrigé contient une erreur : ouvre l&apos;onglet « Version corrigée ».
                      </p>
                    )}
                    <Blocks blocks={q.official} />
                  </>
                )}
                {tab === "fixed" && q.fixed && (
                  <>
                    <p className="max-w-3xl leading-relaxed">
                      <span className="font-semibold">Pourquoi corriger ? </span>
                      <Rich text={q.fixed.why} />
                    </p>
                    <Blocks blocks={q.fixed.solution} />
                  </>
                )}
                {tab === "proposed" && q.proposed && (
                  <>
                    {!q.official && <p className="text-xs text-muted">Ce devoir n&apos;a pas de corrigé officiel pour cette question : cette solution est proposée par le site.</p>}
                    <Blocks blocks={q.proposed} />
                  </>
                )}
              </div>
            </div>
          )}

          {demo && q.demo && (
            <div className="mt-4 min-w-0">
              <Demo id={q.demo} />
            </div>
          )}

          <div className="mt-5 flex flex-col gap-3 border-t border-line pt-4 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex flex-wrap items-center gap-2" role="group" aria-label="Auto-évaluation">
              <span className="text-sm text-muted">Ta réponse :</span>
              <button
                type="button"
                aria-pressed={check === "ok"}
                onClick={() => setSelfCheck(paper, q.id, check === "ok" ? null : "ok")}
                className={`${btn} ${check === "ok" ? "border-ok bg-ok/15 text-ok" : "border-line hover:border-muted"}`}
              >
                Réussi
              </button>
              <button
                type="button"
                aria-pressed={check === "revoir"}
                onClick={() => setSelfCheck(paper, q.id, check === "revoir" ? null : "revoir")}
                className={`${btn} ${check === "revoir" ? "border-fg bg-elev" : "border-line hover:border-muted"}`}
              >
                À revoir
              </button>
            </div>
            {q.review && q.review.length > 0 && (
              <p className="text-sm text-muted">
                Revoir :{" "}
                {q.review.map((r, k) => (
                  <span key={r.href}>
                    {k > 0 && ", "}
                    <Link href={r.href} className="text-fg underline underline-offset-4 hover:no-underline">
                      {r.label}
                    </Link>
                  </span>
                ))}
              </p>
            )}
          </div>
        </>
      )}
    </article>
  );
}
