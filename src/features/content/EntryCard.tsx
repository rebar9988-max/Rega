import { getTranslations } from "next-intl/server";
import { Link } from "@/i18n/routing";
import { LOCALE_META, formatDate, type Locale } from "@/config/locales";
import { localizeText } from "@/lib/content";
import { VerifiedBadge } from "@/components/ui/Badge";
import type { ContentSection } from "./config";
import { textOf, type Entry } from "./queries";

/** Wall-clock times (see wallClock): shown as typed, never shifted into the visitor's time zone. */
export const formatWhen = (d: Date, locale: Locale, withTime = true) => formatDate(d, locale, { dateStyle: "medium", ...(withTime ? { timeStyle: "short" } : {}), timeZone: "UTC" });

export async function EntryCard({ entry, section, locale }: { entry: Entry; section: ContentSection; locale: Locale }) {
  const t = await getTranslations("content");
  const text = textOf(entry, locale);
  if (!text) return null;
  const other = text.fallback ? LOCALE_META[text.locale] : null;
  const city = entry.city ? localizeText({ ...entry.city, name: entry.city.nameEn }, "name", locale) : null;
  const who = entry.business ? localizeText(entry.business, "name", locale) : null;
  const meta: string[] = [];
  if (who) meta.push(who);
  if (city) meta.push(city);
  if (entry.job) meta.push(t(`type_${entry.job.employmentType}` as never));
  if (entry.guide?.readMinutes) meta.push(t("readTime", { count: entry.guide.readMinutes }));
  // Job seekers see how long a posting is open, without opening it.
  if (entry.job && entry.expiresAt) meta.push(`${t("labelCloses")}: ${formatDate(entry.expiresAt, locale, { timeZone: "UTC" })}`);
  // Community posts have no summary: their card shows the start of the post and when it was published.
  const community = section === "community";
  if (community && entry.publishedAt) meta.push(t("postedOn", { date: formatDate(entry.publishedAt, locale, { dateStyle: "medium", timeZone: "UTC" }) }));
  const excerpt = text.summary ?? (community ? text.body : null);

  return (
    <article className={`relative flex h-full flex-col gap-2 rounded-[var(--radius-card)] border border-line bg-surface p-5 card-lift shadow-card hover:border-brand/40 ${community ? "v5-post" : ""}`} data-testid="content-card">
      {community && <span className="v5-post-mark" aria-hidden="true"><svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2" strokeLinejoin="round"><path d="M21 11.5a8.38 8.38 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.38 8.38 0 0 1-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.38 8.38 0 0 1 3.8-.9h.5a8.48 8.48 0 0 1 8 8v.5z" /></svg></span>}
      {entry.event && <p className="text-sm font-semibold text-brand-text"><time dateTime={entry.event.startsAt.toISOString().slice(0, 16)}>{formatWhen(entry.event.startsAt, locale)}</time></p>}
      <h2 className="text-base font-bold">
        <Link href={`/${section}/${entry.slug}`} className="after:absolute after:inset-0 after:content-[''] focus-visible:outline-none">
          <bdi lang={other?.htmlLang} dir={other?.dir}>{text.title}</bdi>
        </Link>
      </h2>
      {excerpt && <p className="line-clamp-3 text-sm text-muted"><bdi lang={other?.htmlLang} dir={other?.dir}>{excerpt}</bdi></p>}
      <div className="mt-auto flex flex-wrap items-center gap-x-3 gap-y-1 pt-2 text-xs text-muted">
        {meta.map((m, i) => <span key={i}><bdi>{m}</bdi></span>)}
        {entry.verified && <VerifiedBadge />}
      </div>
    </article>
  );
}
