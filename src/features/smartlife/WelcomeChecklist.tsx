"use client";

import { useEffect, useState } from "react";
import { STORAGE_KEYS } from "./config";
import { SmartIcon } from "./icons";

/** Progress checklist of one Welcome pillar. Ticks are kept only in this browser (functional storage). */
export function WelcomeChecklist({ pillar, steps, progressLabel, doneLabel }: { pillar: string; steps: string[]; progressLabel: string; doneLabel: string }) {
  const [done, setDone] = useState<string[]>([]);
  useEffect(() => {
    try { const v = JSON.parse(localStorage.getItem(STORAGE_KEYS.checklist) ?? "[]"); if (Array.isArray(v)) setDone(v.filter((x) => typeof x === "string")); } catch { /* unavailable */ }
  }, []);
  const toggle = (id: string) => {
    let all: string[] = [];
    try { const v = JSON.parse(localStorage.getItem(STORAGE_KEYS.checklist) ?? "[]"); if (Array.isArray(v)) all = v.filter((x) => typeof x === "string"); } catch { all = done; }
    const next = all.includes(id) ? all.filter((x) => x !== id) : [...all, id];
    setDone(next);
    try { localStorage.setItem(STORAGE_KEYS.checklist, JSON.stringify(next.slice(-500))); } catch { /* the tick lasts for this visit */ }
  };
  const ids = steps.map((_, i) => `${pillar}:${i}`);
  const count = ids.filter((id) => done.includes(id)).length;
  return (
    <div>
      <div className="mb-2 flex items-center justify-between text-xs font-semibold text-muted">
        <span>{progressLabel}</span><span>{count}/{steps.length} {doneLabel}</span>
      </div>
      <div className="mb-3 h-1.5 overflow-hidden rounded-full bg-surface-2" role="progressbar" aria-valuemin={0} aria-valuemax={steps.length} aria-valuenow={count} aria-label={progressLabel}>
        <div className="h-full rounded-full bg-brand transition-[width]" style={{ width: `${(count / Math.max(1, steps.length)) * 100}%` }} />
      </div>
      <ul className="space-y-2">
        {steps.map((step, i) => {
          const id = ids[i];
          const on = done.includes(id);
          return (
            <li key={id}>
              <label className="flex cursor-pointer items-start gap-3 rounded-lg p-1.5 text-sm text-ink hover:bg-surface-2">
                <input type="checkbox" checked={on} onChange={() => toggle(id)} className="peer sr-only" />
                <span aria-hidden="true" className={`mt-0.5 grid size-5 shrink-0 place-items-center rounded-md border peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-[var(--ring)] ${on ? "border-brand bg-brand text-brand-ink" : "border-line bg-surface"}`}>
                  {on && <SmartIcon name="check" className="size-3.5" />}
                </span>
                <span className={on ? "text-muted line-through" : ""}>{step}</span>
              </label>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
