"use client";

import { useActionState } from "react";
import { useTranslations } from "next-intl";
import { submitCommunityPost, type CommunityState } from "./actions";

/** New-website "write a post or question" composer. Posts are reviewed before they appear. */
export function CommunityComposer({ locale, cities }: { locale: string; cities: { id: string; label: string }[] }) {
  const t = useTranslations("community");
  const [state, action, pending] = useActionState<CommunityState, FormData>(submitCommunityPost, undefined);
  if (state?.ok) return <p role="status" className="v5-composer-done" data-testid="community-submitted">{t("submitted")}</p>;
  return (
    <form action={action} className="v5-composer" data-testid="community-composer">
      <input type="hidden" name="locale" value={locale} />
      <h2 className="v5-composer-title">{t("composeTitle")}</h2>
      <div className="grid gap-3 sm:grid-cols-[2fr_1fr]">
        <label className="grid gap-1 text-xs font-bold text-ink">
          {t("fieldTitle")}
          <input name="title" required minLength={3} maxLength={200} dir="auto" className="v5-field" />
        </label>
        {cities.length > 0 && (
          <label className="grid gap-1 text-xs font-bold text-ink">
            {t("fieldCity")}
            <select name="cityId" defaultValue="" className="v5-field">
              <option value="">{t("anyCity")}</option>
              {cities.map((c) => <option key={c.id} value={c.id}>{c.label}</option>)}
            </select>
          </label>
        )}
      </div>
      <label className="grid gap-1 text-xs font-bold text-ink">
        {t("fieldBody")}
        <textarea name="body" required minLength={10} maxLength={5000} rows={4} dir="auto" className="v5-field py-3" />
      </label>
      {state?.error && <p role="alert" className="text-sm font-semibold text-[var(--danger,#b91c1c)]">{t(`error_${state.error}`)}</p>}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="text-xs text-muted">{t("reviewNote")}</p>
        <button type="submit" disabled={pending} className="v5-composer-btn">{t("submit")}</button>
      </div>
    </form>
  );
}
