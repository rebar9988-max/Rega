import { getTranslations } from "next-intl/server";
import { Link } from "@/i18n/routing";
import { FigmaIcon } from "@/components/home/FigmaIcon";

/** Rega24Travel entry as a new-website guide card (owner 2026-12-12): icon well, title, line and the one CTA. */
export async function TravelBanner({ className = "" }: { className?: string }) {
  const t = await getTranslations("travel");
  return (
    <Link href="/travel" className={`v5-guide ${className}`} data-testid="home-travel-cta">
      <span className="v5-guide-tag"><span className="v5-guide-well" aria-hidden="true"><FigmaIcon name="plane" className="size-5" /></span><span dir="ltr">Rega24Travel</span></span>
      <span className="v5-guide-title">{t("tagline")}</span>
      <span className="v5-guide-cta">
        <span><span className="sr-only">Rega24Travel — </span>{t("startCta")}</span>
        <FigmaIcon name="arrow-right" className="rtl-flip size-4 shrink-0" />
      </span>
    </Link>
  );
}
