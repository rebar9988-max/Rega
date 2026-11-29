import Link from "next/link";
import { getLocale } from "next-intl/server";
import { LOCALE_META, type Locale } from "@/i18n/locales";
import { DrIcon } from "@/components/dr/icons";
import { ENTITIES, SECTIONS, type EntityKey, type FieldDef } from "./config";
import { crmT } from "./i18n";
import { formatMoney } from "./rules";
import { unreadCount, type Row } from "./service";
import { saveEntityAction } from "./actions";

export const input = "min-h-10 w-full rounded-xl border border-line bg-surface px-3 text-sm outline-none focus:border-brand";
export const btn = "inline-flex min-h-10 items-center justify-center gap-2 rounded-xl border border-line px-4 text-sm font-semibold hover:bg-surface-2";
export const btnPrimary = "inline-flex min-h-10 items-center justify-center gap-2 rounded-xl bg-brand px-4 text-sm font-bold text-white hover:opacity-90";
export const card = "rounded-[var(--radius-card)] border border-line bg-surface p-4";

export async function crmContext() {
  const locale = (await getLocale()) as Locale;
  const rtl = LOCALE_META[locale].dir === "rtl";
  return { locale, rtl, t: crmT(locale, rtl) };
}

/** Page frame: title, the twelve section tabs (scrollable on a phone) and the outcome of the last action. */
export async function CrmFrame({ active, children, sp }: { active: string; children: React.ReactNode; sp?: Record<string, string | string[] | undefined> }) {
  const { t } = await crmContext();
  const unread = await unreadCount().catch(() => 0);
  const one = (k: string) => (typeof sp?.[k] === "string" ? (sp[k] as string) : "");
  const err = one("err");
  const ok = one("ok");
  return (
    <>
      <header className="mb-4">
        <h1 className="text-2xl font-extrabold">{t("title")}</h1>
        <p className="text-sm text-muted">{t("subtitle")}</p>
      </header>
      <nav aria-label={t("title")} className="-mx-1 mb-5 flex gap-2 overflow-x-auto px-1 pb-2 text-sm">
        {SECTIONS.map((s) => (
          <Link key={s.key} href={`/dr/crm${s.href}`} aria-current={s.key === active ? "page" : undefined} className={`inline-flex min-h-10 shrink-0 items-center gap-2 rounded-full border px-3 font-semibold ${s.key === active ? "border-brand bg-brand-soft text-brand-text" : "border-line hover:bg-surface-2"}`}>
            {t(`s_${s.key}`)}
            {s.key === "notifications" && unread > 0 && <span className="rounded-full bg-brand px-1.5 text-xs text-white" aria-label={`${unread}`}>{unread}</span>}
          </Link>
        ))}
      </nav>
      {ok && <p role="status" className="mb-4 rounded-xl border border-line bg-surface-2 px-3 py-2 text-sm font-semibold">{t(ok === "deleted" ? "deleted" : "saved")}</p>}
      {err && <p role="alert" className="mb-4 rounded-xl border border-brand bg-brand-soft px-3 py-2 text-sm font-semibold text-brand-text">{t(`err_${err}`)}{one("field") ? ` — ${t(`f_${one("field")}`)}` : ""}</p>}
      {one("ran") && <p role="status" className="mb-4 rounded-xl border border-line bg-surface-2 px-3 py-2 text-sm font-semibold">{t("auto_ran")}: {one("ran")} · {one("skipped")} ↷</p>}
      {children}
    </>
  );
}

export function Empty({ t }: { t: (k: string) => string }) {
  return (
    <div className={`${card} text-center`} data-testid="crm-empty">
      <p className="font-bold">{t("empty")}</p>
      <p className="text-sm text-muted">{t("emptyHint")}</p>
    </div>
  );
}

export function Kpi({ label, value, icon }: { label: string; value: string; icon: Parameters<typeof DrIcon>[0]["name"] }) {
  return (
    <div className={card}>
      <div className="mb-2 flex items-center justify-between text-brand-text"><DrIcon name={icon} className="size-5" /></div>
      <p className="text-2xl font-extrabold tabular-nums" dir="ltr" data-testid="crm-kpi-value">{value}</p>
      <p className="text-sm text-muted">{label}</p>
    </div>
  );
}

const dateValue = (v: unknown, withTime: boolean) => (v instanceof Date ? v.toISOString().slice(0, withTime ? 16 : 10) : "");

/** Create / edit form of any entity, generated from the registry. */
export function EntityForm({ entity, t, initial, customers }: { entity: EntityKey; t: (k: string) => string; initial?: Row; customers: { id: string; name: string }[] }) {
  const def = ENTITIES[entity];
  const control = (f: FieldDef) => {
    const value = initial?.[f.name];
    const id = `crm-${entity}-${f.name}`;
    if (f.type === "select") {
      return (
        <select id={id} name={f.name} defaultValue={typeof value === "string" ? value : f.options?.[0]} className={input}>
          {f.options?.map((o) => <option key={o} value={o}>{t(`v_${o}`) === `v_${o}` ? o : t(`v_${o}`)}</option>)}
        </select>
      );
    }
    if (f.name === "customerId") {
      return (
        <select id={id} name={f.name} defaultValue={typeof value === "string" ? value : ""} className={input}>
          <option value="">—</option>
          {customers.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
        </select>
      );
    }
    if (f.type === "textarea") return <textarea id={id} name={f.name} maxLength={f.max} rows={3} dir="auto" defaultValue={typeof value === "string" ? value : ""} className={`${input} py-2`} />;
    if (f.type === "money") return <input id={id} name={f.name} inputMode="decimal" dir="ltr" defaultValue={typeof value === "number" ? (value / 100).toFixed(2) : ""} placeholder="0.00" className={input} />;
    if (f.type === "date" || f.type === "datetime") return <input id={id} name={f.name} type={f.type === "date" ? "date" : "datetime-local"} dir="ltr" defaultValue={dateValue(value, f.type === "datetime")} className={input} />;
    return <input id={id} name={f.name} type={f.type === "email" ? "email" : "text"} required={f.required} maxLength={f.max} dir={f.type === "email" ? "ltr" : "auto"} defaultValue={typeof value === "string" ? value : ""} className={input} />;
  };
  return (
    <form action={saveEntityAction} className="grid gap-3 sm:grid-cols-2" data-testid={`crm-form-${entity}`}>
      <input type="hidden" name="entity" value={entity} />
      {initial && <input type="hidden" name="id" value={initial.id} />}
      {def.fields.map((f) => (
        <label key={f.name} htmlFor={`crm-${entity}-${f.name}`} className={`flex flex-col gap-1 text-sm font-semibold ${f.type === "textarea" ? "sm:col-span-2" : ""}`}>
          {t(`f_${f.name}`)}{f.required ? " *" : ""}
          {control(f)}
        </label>
      ))}
      <div className="flex gap-2 sm:col-span-2">
        <button type="submit" className={btnPrimary}>{t("save")}</button>
      </div>
    </form>
  );
}

/** One cell value of a list row (money, dates, enums, text). */
export function cell(name: string, row: Row, t: (k: string) => string, locale: string): string {
  const v = row[name];
  if (v === null || v === undefined || v === "") return "—";
  if (v instanceof Date) return new Intl.DateTimeFormat(locale, { dateStyle: "medium" }).format(v);
  if (typeof v === "number") return formatMoney(v, typeof row.currency === "string" ? row.currency : "EUR", locale);
  const s = String(v);
  const tr = t(`v_${s}`);
  return tr === `v_${s}` ? s : tr;
}
