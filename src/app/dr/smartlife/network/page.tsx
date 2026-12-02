import { getLocale } from "next-intl/server";
import { requireDr } from "@/lib/dr-auth";
import type { Locale } from "@/config/locales";
import { adminCopy } from "@/features/smartlife/admin-i18n";
import { listPartners } from "@/features/smartlife/repo";
import { smartlifeDb } from "@/features/smartlife/server";
import { NotReady, card } from "@/features/smartlife/admin-parts";
import { secretName } from "@/features/smartlife/postback";
import { siteOrigin } from "@/lib/seo";

export const dynamic = "force-dynamic";

/** Names of the Cloudflare Worker secrets each network integration reads. Only presence is shown, never a value. */
const NETWORK_SECRETS = [
  ["Awin", "SMARTLIFE_AWIN_API_TOKEN"], ["ADCELL", "SMARTLIFE_ADCELL_API_KEY"], ["CHECK24", "SMARTLIFE_CHECK24_PARTNER_ID"],
  ["Geizhals", "SMARTLIFE_GEIZHALS_API_KEY"], ["Wise", "SMARTLIFE_WISE_PARTNER_KEY"], ["Telekom", "SMARTLIFE_TELEKOM_PARTNER_KEY"],
] as const;

export default async function NetworkConfig() {
  await requireDr("operations.manage");
  const t = adminCopy((await getLocale()) as Locale);
  const db = await smartlifeDb();
  const partners = db ? await listPartners(db) : [];
  return (
    <>
      {!db && <NotReady t={t} />}
      <section className={card} aria-labelledby="env-title">
        <h2 id="env-title" className="text-base font-bold text-ink">{t.envStatus}</h2>
        <p className="mb-3 mt-1 text-xs text-muted">{t.secretsHint}</p>
        <ul className="divide-y divide-line text-sm">
          {NETWORK_SECRETS.map(([name, key]) => (
            <li key={key} className="flex flex-wrap items-center justify-between gap-2 py-2">
              <span className="font-semibold text-ink">{name} <code className="ms-2 text-xs text-muted" dir="ltr">{key}</code></span>
              <span className={`text-xs font-bold ${process.env[key] ? "text-ink" : "text-muted"}`}>{process.env[key] ? t.configured : t.notConfigured}</span>
            </li>
          ))}
        </ul>
      </section>
      <section className={card} aria-labelledby="keys-title">
        <h2 id="keys-title" className="mb-3 text-base font-bold text-ink">{t.trackingKey}</h2>
        {partners.length === 0 ? <p className="text-sm text-muted">{t.noData}</p> : (
          <ul className="divide-y divide-line text-sm">
            {partners.map((p) => <li key={p.id} className="flex justify-between gap-2 py-2"><span className="text-ink">{p.name} <span className="text-xs text-muted" dir="ltr">({p.network_type})</span></span><code dir="ltr" className="text-xs text-muted">{p.tracking_param_key ?? "—"}</code></li>)}
          </ul>
        )}
      </section>
      <section className={card} aria-labelledby="pb-title">
        <h2 id="pb-title" className="text-base font-bold text-ink">{t.postback}</h2>
        <p className="mb-3 mt-1 text-sm text-muted">{t.postbackHint}</p>
        <ul className="divide-y divide-line text-sm">
          {partners.map((p) => (
            <li key={p.id} className="space-y-1 py-2">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="font-semibold text-ink">{p.name}</span>
                <span className={`text-xs font-bold ${process.env[secretName(p.slug)] ? "text-ink" : "text-muted"}`}>{process.env[secretName(p.slug)] ? t.configured : t.notConfigured} · <code dir="ltr">{secretName(p.slug)}</code></span>
              </div>
              <code dir="ltr" className="block overflow-x-auto whitespace-nowrap text-xs text-muted">{`${siteOrigin()}/api/v1/smartlife/postback/${p.slug}?token=<secret>&tx={transaction_id}&amount={commission}&currency=EUR&status={status}&subid={subid}`}</code>
            </li>
          ))}
        </ul>
      </section>
    </>
  );
}
