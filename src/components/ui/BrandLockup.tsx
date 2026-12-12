/**
 * REGA24 brand standard (owner-approved new website, 2026-12-12): the geometric pin-R mark on crimson, the "REGA24"
 * wordmark and the Kurdish name "ڕێگا٢٤" as a pill, with an optional tagline. Pure SVG + text: sharp at every size,
 * no image request. Decorative inside links that carry their own accessible name.
 */
export function BrandMark({ className = "", inverse = false, size = "md" }: { className?: string; inverse?: boolean; size?: "sm" | "md" }) {
  return (
    <span className={`r24-mark ${inverse ? "r24-mark-inverse" : "r24-mark-crimson"} r24-mark-${size} ${className}`} aria-hidden="true">
      <svg viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg" focusable="false">
        <path d="M12 2.25C7.85786 2.25 4.5 5.46827 4.5 9.4375C4.5 14.125 9.65 18.85 11.47 20.42C11.77 20.68 12.23 20.68 12.53 20.42C14.35 18.85 19.5 14.125 19.5 9.4375C19.5 5.46827 16.1421 2.25 12 2.25Z" stroke="currentColor" strokeWidth="1.85" strokeLinejoin="round" />
        <path d="M9.2 13.5V7.6H12.35C13.7 7.6 14.7 8.45 14.7 9.75C14.7 10.82 14.02 11.6 12.95 11.82L15.1 14.3" stroke="currentColor" strokeWidth="1.95" strokeLinecap="round" strokeLinejoin="round" />
        <path d="M9.2 10.75H12.2" stroke="currentColor" strokeWidth="1.85" strokeLinecap="round" />
      </svg>
    </span>
  );
}

export function BrandLockup({ tagline, className = "" }: { tagline?: string; className?: string }) {
  return (
    <span className={`rega-brand-lockup ${className}`} dir="ltr">
      <BrandMark />
      <span className="r24-wordmark-group">
        <span className="r24-wordmark-row">
          <span className="r24-wordmark-en" lang="en">REGA24</span>
          <span className="r24-wordmark-ckb" lang="ckb" dir="rtl">ڕێگا٢٤</span>
        </span>
        {tagline && <span className="r24-wordmark-tagline" dir="auto">{tagline}</span>}
      </span>
    </span>
  );
}
