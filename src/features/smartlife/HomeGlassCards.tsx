import { Link } from "@/i18n/routing";
import type { Locale } from "@/config/locales";
import { sectionEnabled } from "@/config/sections";
import { SmartIcon, type SmartIconName } from "./icons";
import { HOME_GLASS_COPY as COPY, type CardKey } from "./home-glass-i18n";

/**
 * Home glass cards: SmartLife, Welcome (Travel has its own Rega24Travel banner above) (owner design 2026-12-03, from the owner's Canva reference
 * "Rega24-Glass-Cards"). Real photos (text-free WebP in /public/home/cards), glass panel, icon chip and button in
 * HTML/CSS, every word from the visitor's language below. Since 2026-12-12 they are new-website guide cards.
 */
const CARDS: { key: CardKey; href: string; icon: SmartIconName; section: string }[] = [
  { key: "smartlife", href: "/smartlife", icon: "layers", section: "smartlife" },
  { key: "welcome", href: "/welcome", icon: "gate", section: "welcome" },
];

export function HomeGlassCards({ locale, className = "" }: { locale: Locale; className?: string }) {
  const t = COPY[locale] ?? COPY.en;
  const cards = CARDS.filter((c) => sectionEnabled(c.section));
  if (!cards.length) return null;
  // New website (owner 2026-12-12): rendered as guide cards inside the home guide hub grid.
  return (
    <>
      {cards.map((c) => (
        <Link key={c.key} href={c.href} className={`v5-guide ${className}`} data-testid={`home-glass-${c.key}`} aria-labelledby={`rg-glass-${c.key}-t`}>
          <span className="v5-guide-tag"><span className="v5-guide-well" aria-hidden="true"><SmartIcon name={c.icon} className="size-5" /></span><span dir="ltr">Rega24</span></span>
          <span id={`rg-glass-${c.key}-t`} className="v5-guide-title">{t[c.key].title}</span>
          <span className="v5-guide-lead">{t[c.key].lead}</span>
          <span className="v5-guide-cta">
            {t.cta}
            <SmartIcon name="arrow" className="size-4 shrink-0 rtl:-scale-x-100" />
          </span>
        </Link>
      ))}
    </>
  );
}
