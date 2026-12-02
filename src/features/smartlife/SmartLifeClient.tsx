"use client";

import { useEffect, useMemo, useState } from "react";
import { OPTIMIZATION_HUB, SMARTLIFE_CATEGORIES, STORAGE_KEYS, SUBCATEGORIES, WELCOME_PILLARS, type CategorySlug } from "./config";
import type { PublicCopy } from "./i18n";
import { SmartIcon, PartnerBadge, type SmartIconName } from "./icons";
import { yearlySaving } from "./safety";

export type ClientOffer = {
  id: string; category: string; sub: string | null; title: string; description: string; price: string | null;
  monthly: number | null; fee: number | null; badge: string | null; dealz: boolean; image: string | null;
  partner: string; logo: string | null; logoVerified: boolean;
};

const PILLAR_ICON: Record<(typeof WELCOME_PILLARS)[number], SmartIconName> = { housing: "home", jobs: "briefcase", language: "book", integration: "globe", government: "building", health: "pulse", everyday: "sun", rights: "scale" };
const tile = "flex min-h-24 flex-col items-center justify-center gap-2 rounded-[var(--radius-card)] border border-line bg-surface p-3 text-center text-sm font-semibold text-ink shadow-card transition-[box-shadow,transform] hover:shadow-[var(--shadow-hover)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--ring)] aria-pressed:border-brand aria-pressed:bg-brand-soft";
const card = "rounded-[var(--radius-card)] border border-line bg-surface p-4 shadow-card";

function readList(key: string): string[] {
  try { const v = JSON.parse(localStorage.getItem(key) ?? "[]"); return Array.isArray(v) ? v.filter((x) => typeof x === "string").slice(0, 200) : []; } catch { return []; }
}
function writeList(key: string, list: string[]) { try { localStorage.setItem(key, JSON.stringify(list)); } catch { /* storage unavailable: the choice lasts for this visit */ } }

function OfferCard({ o, copy, money, isSaved, onToggle }: { o: ClientOffer; copy: PublicCopy; money: Intl.NumberFormat; isSaved: boolean; onToggle: () => void }) {
  return (
    <article className={`${card} flex flex-col gap-3`} aria-labelledby={`offer-${o.id}`}>
      <div className="flex items-start justify-between gap-2">
        <PartnerBadge name={o.partner} logo={o.logo} verified={o.logoVerified} />
        <span className="rounded-full border border-line px-2 py-0.5 text-[11px] font-semibold text-muted">{copy.disclosure}</span>
      </div>
      <div>
        <h3 id={`offer-${o.id}`} className="text-base font-bold text-ink">{o.title}</h3>
        {o.description && <p className="mt-1 line-clamp-3 text-sm text-muted">{o.description}</p>}
      </div>
      <div className="mt-auto flex flex-wrap items-center gap-2 text-sm">
        {o.badge && <span className="rounded-full bg-brand-soft px-2 py-0.5 text-xs font-bold text-brand-text">{o.badge}</span>}
        {o.price ? <span className="font-bold text-ink">{o.price}</span> : o.monthly != null && <span className="font-bold text-ink">{money.format(o.monthly)} {copy.perMonth}</span>}
        {o.fee ? <span className="text-xs text-muted">+ {money.format(o.fee)} {copy.oneOff}</span> : null}
      </div>
      <div className="flex items-center gap-2">
        <a href={`/go/${encodeURIComponent(o.id)}`} rel="sponsored nofollow noopener" target="_blank" className="inline-flex min-h-11 flex-1 items-center justify-center gap-2 rounded-[var(--radius-control,0.75rem)] bg-brand px-4 text-sm font-bold text-brand-ink hover:bg-brand-hover focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--ring)]">
          {copy.toOffer}<SmartIcon name="external" className="size-4 rtl:-scale-x-100" />
        </a>
        <button type="button" onClick={onToggle} aria-pressed={isSaved} className="inline-flex min-h-11 items-center gap-1.5 rounded-[var(--radius-control,0.75rem)] border border-line px-3 text-sm font-semibold text-ink hover:bg-surface-2 aria-pressed:border-brand aria-pressed:text-brand-text">
          <SmartIcon name="heart" className="size-4" />{isSaved ? copy.saved : copy.save}
        </button>
      </div>
      <p className="sr-only">{copy.disclosure} — {o.partner}</p>
    </article>
  );
}

export function SmartLifeClient({ offers, copy, locale, initialCategory, initialSub, welcomeHref }: {
  offers: ClientOffer[]; copy: PublicCopy; locale: string; initialCategory: CategorySlug | null; initialSub: string | null; welcomeHref: string;
}) {
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState<CategorySlug | null>(initialCategory);
  const [sub, setSub] = useState<string | null>(initialSub);
  const [saved, setSaved] = useState<string[]>([]);
  const [alerts, setAlerts] = useState<string[]>([]);
  const [current, setCurrent] = useState("");
  useEffect(() => { setSaved(readList(STORAGE_KEYS.saved)); setAlerts(readList(STORAGE_KEYS.alerts)); }, []);

  const money = useMemo(() => new Intl.NumberFormat(locale === "ckb" ? "ckb-IQ" : locale, { style: "currency", currency: "EUR" }), [locale]);
  const q = query.trim().toLowerCase();
  const visible = offers.filter((o) => (!category || o.category === category) && (!sub || o.sub === sub) &&
    (!q || `${o.title} ${o.description} ${o.partner} ${copy.categories[o.category as CategorySlug] ?? ""}`.toLowerCase().includes(q)));
  const dealz = offers.filter((o) => o.dealz).slice(0, 8);
  const savedOffers = offers.filter((o) => saved.includes(o.id));
  const cheapest = category ? offers.filter((o) => o.category === category && o.monthly != null).sort((a, b) => a.monthly! - b.monthly!)[0] : undefined;
  const currentEur = Number(current.replace(",", "."));
  const saving = cheapest && current && Number.isFinite(currentEur) ? yearlySaving(currentEur, cheapest.monthly!, cheapest.fee ?? 0) : null;

  const toggle = (list: string[], id: string, key: string, set: (l: string[]) => void) => {
    const next = list.includes(id) ? list.filter((x) => x !== id) : [...list, id];
    set(next); writeList(key, next);
  };
  const pick = (c: CategorySlug | null, s: string | null = null) => {
    setCategory(c); setSub(s); setCurrent("");
    try { const u = new URL(window.location.href); if (c) u.searchParams.set("c", c); else u.searchParams.delete("c"); if (s) u.searchParams.set("s", s); else u.searchParams.delete("s"); history.replaceState(null, "", u); } catch { /* URL update is optional */ }
  };

  return (
    <div className="space-y-8">
      <form role="search" onSubmit={(e) => e.preventDefault()} className="relative">
        <label htmlFor="smartlife-q" className="sr-only">{copy.searchLabel}</label>
        <SmartIcon name="search" className="pointer-events-none absolute start-4 top-1/2 size-5 -translate-y-1/2 text-muted" />
        <input id="smartlife-q" type="search" value={query} onChange={(e) => setQuery(e.target.value)} placeholder={copy.searchPlaceholder} autoComplete="off"
          className="min-h-13 w-full rounded-full border border-line bg-surface ps-12 pe-4 text-base text-ink shadow-card placeholder:text-muted focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--ring)]" />
      </form>

      <section aria-labelledby="sl-cats">
        <h2 id="sl-cats" className="mb-3 text-lg font-extrabold text-ink">{copy.categoriesTitle}</h2>
        <div className="grid grid-cols-3 gap-3 sm:grid-cols-4 lg:grid-cols-7">
          <button type="button" className={tile} aria-pressed={category === null} onClick={() => pick(null)}><SmartIcon name="search" className="size-7 text-brand-text" />{copy.allCategories}</button>
          {SMARTLIFE_CATEGORIES.map((c) => (
            <button key={c.slug} type="button" className={tile} aria-pressed={category === c.slug} onClick={() => pick(c.slug)}>
              <SmartIcon name={c.icon} className="size-7 text-brand-text" /><span className="leading-tight">{copy.categories[c.slug]}</span>
              {alerts.includes(c.slug) && <span className="sr-only">{copy.alertOn}</span>}
            </button>
          ))}
        </div>
        {category && SUBCATEGORIES[category] && (
          <div className="mt-3 flex flex-wrap gap-2" role="group" aria-label={copy.categories[category]}>
            {SUBCATEGORIES[category].map((s) => (
              <button key={s.slug} type="button" dir="ltr" aria-pressed={sub === s.slug} onClick={() => pick(category, sub === s.slug ? null : s.slug)}
                className="inline-flex min-h-9 items-center rounded-full border border-line bg-surface px-3 text-sm font-semibold text-ink hover:bg-surface-2 aria-pressed:border-brand aria-pressed:bg-brand-soft aria-pressed:text-brand-text">{s.label}</button>
            ))}
          </div>
        )}
      </section>

      {dealz.length > 0 && (
        <section aria-labelledby="sl-dealz">
          <h2 id="sl-dealz" className="mb-3 flex items-center gap-2 text-lg font-extrabold text-ink"><SmartIcon name="tag" className="size-5 text-brand-text" />{copy.dealzTitle}</h2>
          <div className="-mx-4 flex snap-x gap-3 overflow-x-auto px-4 pb-2 [scrollbar-width:thin]">
            {dealz.map((o) => <div key={o.id} className="w-72 shrink-0 snap-start"><OfferCard o={o} copy={copy} money={money} isSaved={saved.includes(o.id)} onToggle={() => toggle(saved, o.id, STORAGE_KEYS.saved, setSaved)} /></div>)}
          </div>
        </section>
      )}

      <section aria-labelledby="sl-offers">
        <h2 id="sl-offers" className="mb-3 text-lg font-extrabold text-ink">{copy.offersTitle}{category ? ` · ${copy.categories[category]}` : ""}</h2>
        {offers.length === 0 || (category && !offers.some((o) => o.category === category)) ? (
          <div className="rounded-[var(--radius-card)] border border-dashed border-line bg-surface px-4 py-8 text-center">
            <p className="font-bold text-ink">{copy.emptyTitle}</p><p className="mx-auto mt-1 max-w-xl text-sm text-muted">{copy.emptyBody}</p>
          </div>
        ) : visible.length === 0 ? <p className="text-sm text-muted">{copy.noMatch}</p> : (
          <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">{visible.map((o) => <OfferCard key={o.id} o={o} copy={copy} money={money} isSaved={saved.includes(o.id)} onToggle={() => toggle(saved, o.id, STORAGE_KEYS.saved, setSaved)} />)}</div>
        )}
        <p className="mt-3 text-xs text-muted">{copy.disclosureLong}</p>
      </section>

      {category && (
        <section aria-labelledby="sl-calc" className={card}>
          <h2 id="sl-calc" className="text-base font-extrabold text-ink">{copy.calcTitle}</h2>
          <p className="mt-1 text-sm text-muted">{copy.calcHint}</p>
          {cheapest ? (
            <div className="mt-3 grid gap-3 sm:grid-cols-3 sm:items-end">
              <label className="text-sm font-semibold text-ink">{copy.calcCurrent}
                <input inputMode="decimal" value={current} onChange={(e) => setCurrent(e.target.value.replace(/[^\d.,]/g, "").slice(0, 8))} className="mt-1 min-h-11 w-full rounded-lg border border-line bg-surface px-3 text-ink" />
              </label>
              <p className="text-sm text-muted">{copy.calcBest}<br /><span className="font-bold text-ink">{cheapest.partner} · {money.format(cheapest.monthly!)} {copy.perMonth}</span></p>
              <p className="text-sm text-muted" aria-live="polite">{copy.calcSaving}<br /><span className="text-lg font-extrabold text-ink">{saving == null ? "—" : money.format(Math.max(0, saving))}</span></p>
            </div>
          ) : <p className="mt-3 text-sm text-muted">{copy.calcNone}</p>}
        </section>
      )}

      <section aria-labelledby="sl-hub">
        <h2 id="sl-hub" className="mb-3 text-lg font-extrabold text-ink">{copy.hubTitle}</h2>
        <div className="grid grid-cols-3 gap-3 md:grid-cols-6">
          {OPTIMIZATION_HUB.map((h) => (
            <button key={h.key} type="button" className={tile} onClick={() => pick(h.category, "sub" in h ? h.sub : null)}><SmartIcon name={h.icon} className="size-6 text-brand-text" />{copy.hub[h.key]}</button>
          ))}
        </div>
      </section>

      <div className="grid gap-4 lg:grid-cols-2">
        <section aria-labelledby="sl-saved" className={card}>
          <h2 id="sl-saved" className="flex items-center gap-2 text-base font-extrabold text-ink"><SmartIcon name="heart" className="size-5 text-brand-text" />{copy.savedTitle}</h2>
          {savedOffers.length ? <ul className="mt-2 space-y-1.5 text-sm">{savedOffers.map((o) => <li key={o.id} className="flex items-center justify-between gap-2"><span className="text-ink">{o.title} <span className="text-muted">· {o.partner}</span></span><a className="font-semibold text-brand-text hover:underline" href={`/go/${encodeURIComponent(o.id)}`} rel="sponsored nofollow noopener" target="_blank">{copy.toOffer}</a></li>)}</ul>
            : <p className="mt-2 text-sm text-muted">{copy.savedEmpty}</p>}
        </section>
        <section aria-labelledby="sl-alerts" className={card}>
          <h2 id="sl-alerts" className="flex items-center gap-2 text-base font-extrabold text-ink"><SmartIcon name="bell" className="size-5 text-brand-text" />{copy.alertsTitle}</h2>
          <p className="mt-1 text-sm text-muted">{copy.alertsHint}</p>
          <div className="mt-3 flex flex-wrap gap-2">
            {SMARTLIFE_CATEGORIES.map((c) => (
              <button key={c.slug} type="button" aria-pressed={alerts.includes(c.slug)} onClick={() => toggle(alerts, c.slug, STORAGE_KEYS.alerts, setAlerts)}
                className="inline-flex min-h-9 items-center gap-1.5 rounded-full border border-line px-3 text-xs font-semibold text-ink hover:bg-surface-2 aria-pressed:border-brand aria-pressed:bg-brand-soft aria-pressed:text-brand-text">
                {alerts.includes(c.slug) && <SmartIcon name="check" className="size-3.5" />}{copy.categories[c.slug]}
              </button>
            ))}
          </div>
        </section>
      </div>

      <section aria-labelledby="sl-stories">
        <h2 id="sl-stories" className="text-lg font-extrabold text-ink">{copy.storiesTitle}</h2>
        <p className="mb-3 text-sm text-muted">{copy.storiesLead}</p>
        <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
          {WELCOME_PILLARS.map((p) => (
            <a key={p} href={`${welcomeHref}#${p}`} className={`${card} flex items-center gap-3 font-semibold text-ink hover:shadow-[var(--shadow-hover)]`}>
              <span className="grid size-10 shrink-0 place-items-center rounded-full bg-brand-soft text-brand-text"><SmartIcon name={PILLAR_ICON[p]} className="size-5" /></span>
              <span className="text-sm leading-tight">{copy.welcome.pillars[p].title}</span>
            </a>
          ))}
        </div>
      </section>
    </div>
  );
}
