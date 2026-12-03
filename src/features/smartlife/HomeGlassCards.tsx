import { Link } from "@/i18n/routing";
import type { Locale } from "@/config/locales";
import { sectionEnabled } from "@/config/sections";
import { SmartIcon, type SmartIconName } from "./icons";
import { HOME_GLASS_COPY as COPY, type CardKey } from "./home-glass-i18n";

/**
 * Home glass cards: Travel, SmartLife, Welcome (owner design 2026-12-03, from the owner's Canva reference
 * "Rega24-Glass-Cards"). Real photos (text-free WebP in /public/home/cards), glass panel, icon chip and button in
 * HTML/CSS, every word from the visitor's language below. Placed under the Rega24Travel banner; header and
 * top banner untouched.
 */
const CARDS: { key: CardKey; href: string; icon: SmartIconName; section: string }[] = [
  { key: "travel", href: "/travel", icon: "briefcase", section: "travel" },
  { key: "smartlife", href: "/smartlife", icon: "layers", section: "smartlife" },
  { key: "welcome", href: "/welcome", icon: "gate", section: "welcome" },
];

export function HomeGlassCards({ locale, className = "" }: { locale: Locale; className?: string }) {
  const t = COPY[locale] ?? COPY.en;
  const cards = CARDS.filter((c) => sectionEnabled(c.section));
  if (!cards.length) return null;
  return (
    <section className={className} aria-label={t.label} data-testid="home-glass-cards">
      <ul className="rg-glass-grid">
        {cards.map((c) => (
          <li key={c.key}>
            <Link href={c.href} className="rg-glass-card group" data-testid={`home-glass-${c.key}`} aria-labelledby={`rg-glass-${c.key}-t`}>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={`/home/cards/${c.key}.webp`} alt="" width={1000} height={496} loading="lazy" decoding="async" className="rg-glass-photo" />
              <span className="rg-glass-panel">
                <span className="rg-glass-chip" aria-hidden="true"><SmartIcon name={c.icon} className="size-7" /></span>
                <span id={`rg-glass-${c.key}-t`} className="rg-glass-title">{t[c.key].title}</span>
                <span className="rg-glass-lead">{t[c.key].lead}</span>
                <span className="rg-glass-btn">
                  {t.cta}
                  <SmartIcon name="arrow" className="size-5 shrink-0 rtl:-scale-x-100" />
                </span>
              </span>
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}
