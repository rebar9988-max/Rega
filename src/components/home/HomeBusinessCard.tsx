import { useTranslations } from "next-intl";
import { Link } from "@/i18n/routing";
import type { Locale } from "@/i18n/locales";
import { formatNumber } from "@/i18n/locales";
import { countryName, localize, type Localized } from "@/lib/content";
import type { HomeBusinessData } from "@/lib/data";
import { Avatar } from "@/components/ui/Avatar";
import { Text } from "@/components/ui/Bidi";
import { FigmaIcon } from "@/components/home/FigmaIcon";
import { OpenBadge } from "@/components/home/OpenBadge";
import { responsiveImage } from "@/features/business-images/variants";
import { directionsUrl, safeTel } from "@/lib/urls";
import { whatsappLink } from "@/lib/whatsapp";
import { SaveButton } from "@/components/business/SaveButton";

/**
 * Home business card of the approved REGA24 reference: cover photo (or the business's own logo / initial, never a
 * stock photo), real rating and review count only when reviews exist, "open now" computed in the visitor's browser
 * from the stored hours, name with its category icon, category · city · country, and Call / WhatsApp / Directions,
 * each only when the business has that data. The name is a stretched link (one focus stop for the profile); the
 * actions sit above it. Save uses the existing device-only saved list (/saved).
 */
export function HomeBusinessCard({ b, locale, pageLang, category, icon }: { b: HomeBusinessData; locale: Locale; pageLang: string; category: Localized | null; icon: string }) {
  const t = useTranslations("businesses");
  const th = useTranslations("home");
  const tn = useTranslations("nearby");
  const name = localize(b, "name", locale);
  const loc = b.locations[0];
  const city = loc?.city;
  const cityName = city ? localize({ ...city, name: city.nameEn }, "name", locale) : null;
  const country = loc?.countryCode ? countryName({ code: loc.countryCode }, locale) : null;
  const tel = safeTel(b.phone ?? loc?.phone);
  const whatsapp = whatsappLink(b.whatsapp);
  const directions = loc ? directionsUrl(loc.latitude, loc.longitude) : null;
  const description = b.description || b.descriptionCkb || b.descriptionDe ? localize(b, "description", locale) : null;
  const ts = useTranslations("saved");
  return (
    // New website directory card: full cover with the category pill, save button, open state and rating over it;
    // location line, name, description; call / WhatsApp / directions and the profile cue in the footer.
    <article className="rega-home-business rh-biz v5-biz">
      <div className="rh-biz-media">
        {b.coverUrl ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img {...responsiveImage(b.coverUrl)} sizes="(min-width: 1024px) 400px, (min-width: 640px) 50vw, 100vw" alt="" width={480} height={300} loading="lazy" decoding="async" className="rh-biz-img" />
        ) : (
          <div className="rh-biz-fallback"><Avatar name={name.text} src={b.logoUrl} size="size-16" /></div>
        )}
        <span className="v5-biz-shade" aria-hidden="true" />
        <div className="v5-biz-top">
          {category && <span className="v5-biz-pill"><FigmaIcon name={icon} className="size-3.5 shrink-0" /><Text value={category} pageLang={pageLang} /></span>}
          <SaveButton slug={b.slug} label={ts("save")} savedLabel={ts("saved")} addedText={ts("added")} removedText={ts("removed")} iconOnly className="v5-biz-save" />
        </div>
        {(loc || b.ratingCount > 0) && (
          <div className="v5-biz-bottom">
            {loc ? <OpenBadge hours={loc.openingHours} countryCode={loc.countryCode} regionSlug={city?.region?.slug} label={th("openNow")} /> : <span />}
            {b.ratingCount > 0 && (
              <span className="rh-rating" role="img" aria-label={th("ratingLabel", { rating: formatNumber(b.ratingAvg, locale, { maximumFractionDigits: 1 }), count: b.ratingCount })}>
                <FigmaIcon name="star" className="rh-rating-star" />
                <span aria-hidden="true">{formatNumber(b.ratingAvg, locale, { minimumFractionDigits: 1, maximumFractionDigits: 1 })} ({formatNumber(b.ratingCount, locale)})</span>
              </span>
            )}
          </div>
        )}
      </div>
      <div className="rh-biz-body">
        {(cityName || country) && (
          <p className="v5-biz-loc">
            <FigmaIcon name="map-pin" className="size-3.5 shrink-0" />
            <span className="min-w-0 truncate">{cityName && <Text value={cityName} pageLang={pageLang} />}{cityName && country ? " — " : ""}{country}</span>
          </p>
        )}
        <h3 className="rh-biz-name">
          <Link href={`/business/${b.slug}`} className="rh-stretch">
            <Text value={name} pageLang={pageLang} />
          </Link>
          {b.verified && <span className="rh-verified" title={t("verified")}><FigmaIcon name="badge-check" className="size-4 shrink-0" /><span className="sr-only">{t("verified")}</span></span>}
        </h3>
        {description && <p className="v5-biz-desc"><Text value={description} pageLang={pageLang} /></p>}
        <div className="rh-biz-actions">
          {tel && (
            <a href={`tel:${tel}`} className="rh-act" aria-label={`${t("call")} – ${name.text}`} title={t("call")}>
              <FigmaIcon name="phone" className="size-4 shrink-0" />
            </a>
          )}
          {whatsapp && (
            <a href={whatsapp} target="_blank" rel="noopener noreferrer" className="rh-act" aria-label={`${t("whatsapp")} – ${name.text}`} title={t("whatsapp")}>
              <FigmaIcon name="message-circle" className="rh-act-wa size-4 shrink-0" />
            </a>
          )}
          {directions && (
            <a href={directions} target="_blank" rel="noopener noreferrer" className="rh-act rh-act-dir" aria-label={`${tn("directions")} – ${name.text}`} title={tn("directions")}>
              <FigmaIcon name="navigation" className="size-4 shrink-0" />
            </a>
          )}
          {/* Visual cue only: the whole card is the profile link (the name), so this adds no second tab stop. */}
          <span className="v5-biz-cta" aria-hidden="true">{th("viewProfile")}</span>
        </div>
      </div>
    </article>
  );
}
