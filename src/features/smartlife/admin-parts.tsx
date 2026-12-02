import type { AdminCopy } from "./admin-i18n";

export const card = "rounded-[var(--radius-card)] border border-line bg-surface p-4 shadow-card sm:p-5";
export const field = "mt-1 min-h-10 w-full rounded-lg border border-line bg-surface px-3 text-sm text-ink focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-[var(--ring)]";
export const primaryBtn = "inline-flex min-h-10 items-center justify-center rounded-lg bg-brand px-4 text-sm font-bold text-brand-ink hover:bg-brand-hover";
export const ghostBtn = "inline-flex min-h-9 items-center justify-center rounded-lg border border-line px-3 text-xs font-bold text-ink hover:bg-surface-2";
export const eur = new Intl.NumberFormat("de-DE", { style: "currency", currency: "EUR" });

/** Shown until D1 migration 0008 is applied (or outside the D1 runtime): no error, no fake numbers. */
export function NotReady({ t }: { t: AdminCopy }) {
  return (
    <section className={`${card} border-s-4 border-s-brand`} role="status">
      <p className="text-sm font-bold text-ink">{t.notReady}</p>
      <p className="mt-1 text-sm text-muted">{t.notReadyHint}</p>
    </section>
  );
}
