"use client";

import { useActionState, useState } from "react";
import { useTranslations } from "next-intl";
import { submitCommunityPost, type CommunityState } from "./actions";

const BODY_MAX = 5000;

/** Premium-glass "write a post or question" composer. Posts are reviewed in /dr before they appear. */
export function CommunityComposer({ locale, cities }: { locale: string; cities: { id: string; label: string }[] }) {
  const t = useTranslations("community");
  const [state, action, pending] = useActionState<CommunityState, FormData>(submitCommunityPost, undefined);
  const [length, setLength] = useState(0);
  if (state?.ok) {
    return (
      <div role="status" className="v5-composer v5-composer-done" data-testid="community-submitted">
        <span className="v5-composer-well" aria-hidden="true">
          <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round"><path d="M20 6 9 17l-5-5" /></svg>
        </span>
        <p className="min-w-0">{t("submitted")}</p>
      </div>
    );
  }
  return (
    <form action={action} className="v5-composer" data-testid="community-composer" aria-labelledby="community-compose-title">
      <input type="hidden" name="locale" value={locale} />
      <div className="v5-composer-head">
        <span className="v5-composer-well" aria-hidden="true">
          <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M12 20h9" /><path d="M16.5 3.5a2.12 2.12 0 1 1 3 3L7 19l-4 1 1-4Z" /></svg>
        </span>
        <div className="min-w-0">
          <h2 id="community-compose-title" className="v5-composer-title">{t("composeTitle")}</h2>
          <p className="text-sm text-muted">{t("reviewNote")}</p>
        </div>
      </div>
      <div className="grid gap-3 sm:grid-cols-[2fr_1fr]">
        <label className="v5-label">
          {t("fieldTitle")}
          <input name="title" required minLength={3} maxLength={200} dir="auto" autoComplete="off" className="v5-field" />
        </label>
        {cities.length > 0 && (
          <label className="v5-label">
            {t("fieldCity")}
            <select name="cityId" defaultValue="" className="v5-field">
              <option value="">{t("anyCity")}</option>
              {cities.map((c) => <option key={c.id} value={c.id}>{c.label}</option>)}
            </select>
          </label>
        )}
      </div>
      <label className="v5-label">
        {t("fieldBody")}
        <textarea name="body" required minLength={10} maxLength={BODY_MAX} rows={5} dir="auto" aria-describedby="community-body-count"
          onChange={(e) => setLength(e.currentTarget.value.length)} className="v5-field py-3" />
        <span id="community-body-count" className="v5-counter" dir="ltr">{length} / {BODY_MAX}</span>
      </label>
      {state?.error && <p role="alert" className="v5-alert">{t(`error_${state.error}`)}</p>}
      <div className="flex justify-end">
        <button type="submit" disabled={pending} aria-busy={pending} className="v5-composer-btn">
          <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" className="rtl:-scale-x-100"><path d="m22 2-7 20-4-9-9-4Z" /><path d="M22 2 11 13" /></svg>
          {t("submit")}
        </button>
      </div>
    </form>
  );
}
