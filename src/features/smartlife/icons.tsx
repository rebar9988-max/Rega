/** One stroke icon set for SmartLife, Welcome and the Revenue Control Center (24×24, currentColor, no emoji). */
const PATHS = {
  scale: "M12 3v18M7 21h10M5 7h14M5 7l-3 7a3.5 3.5 0 0 0 6 0L5 7zm14 0-3 7a3.5 3.5 0 0 0 6 0l-3-7z",
  phone: "M8 2.5h8a1.5 1.5 0 0 1 1.5 1.5v16a1.5 1.5 0 0 1-1.5 1.5H8A1.5 1.5 0 0 1 6.5 20V4A1.5 1.5 0 0 1 8 2.5zM11 18h2",
  wifi: "M2.5 9a14 14 0 0 1 19 0M5.5 12.5a9.5 9.5 0 0 1 13 0M8.5 16a5 5 0 0 1 7 0M12 19.5h.01",
  bolt: "M13 2 4 14h7l-1 8 9-12h-7l1-8z",
  shield: "M12 3 4.5 6v5.5c0 4.5 3.2 8.2 7.5 9.5 4.3-1.3 7.5-5 7.5-9.5V6L12 3zm-3.5 9 2.5 2.5L16 10",
  send: "M21.5 2.5 10 14M21.5 2.5 14.5 21.5l-4.5-7.5-7.5-4.5 19-7z",
  plane: "M17.8 19.2 16 11l3.5-3.5c1.5-1.5 2-3.5 1.5-4.5-1-.5-3 0-4.5 1.5L13 8 4.8 6.2l-1.6 1.6L10 11l-3 3-2.5-.5L3 15l3.5 1.5L8 20l1.5-1.5-.5-2.5 3-3 3.2 6.8 1.6-1.6z",
  sofa: "M4 11V8a3 3 0 0 1 3-3h10a3 3 0 0 1 3 3v3M2.5 13a2 2 0 0 1 4 0v2h11v-2a2 2 0 0 1 4 0v5h-19v-5zM5 18v2M19 18v2",
  chip: "M7 7h10v10H7zM10 10h4v4h-4zM10 3v4M14 3v4M10 17v4M14 17v4M3 10h4M3 14h4M17 10h4M17 14h4",
  book: "M4 4.5A2.5 2.5 0 0 1 6.5 2H20v17H6.5A2.5 2.5 0 0 0 4 21.5v-17zM4 19.5A2.5 2.5 0 0 1 6.5 17H20",
  tag: "M20.6 13.4 13.4 20.6a2 2 0 0 1-2.8 0L3 13V3h10l7.6 7.6a2 2 0 0 1 0 2.8zM7.5 7.5h.01",
  bus: "M6 3h12a2 2 0 0 1 2 2v11H4V5a2 2 0 0 1 2-2zM4 11h16M4 16v3h3v-3M17 16v3h3v-3M8 13.5h.01M16 13.5h.01",
  piggy: "M19 10.5c.6-1.5 1.7-2 2.5-2-.2 1-.6 1.8-1.1 2.4.4.6.6 1.3.6 2.1 0 2-1.3 3.7-3 4.5V20h-3v-2h-4v2H8v-2.6C5.6 16.4 4 14.4 4 12c0-3.3 3.6-6 8-6 1.4 0 2.8.3 4 .8M16 11h.01M2 9.5c0 1.3 1 2.5 2 2.5",
  receipt: "M5 2.5h14v19l-2.3-1.5-2.4 1.5-2.3-1.5-2.3 1.5-2.4-1.5L5 21.5v-19zM9 7.5h6M9 11.5h6M9 15.5h3",
  search: "M11 4a7 7 0 1 1 0 14 7 7 0 0 1 0-14zm9.5 16.5-4.5-4.5",
  heart: "M12 20.5 4.2 12.8a4.8 4.8 0 0 1 6.8-6.8l1 1 1-1a4.8 4.8 0 0 1 6.8 6.8L12 20.5z",
  bell: "M6 9a6 6 0 1 1 12 0c0 6 2.5 7.5 2.5 7.5h-17S6 15 6 9zM10 20a2.2 2.2 0 0 0 4 0",
  check: "M4.5 12.5 9.5 17.5 19.5 6.5",
  external: "M14 4h6v6M20 4l-9 9M18 14v5a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1h5",
  home: "M3.5 10.5 12 3.5l8.5 7M5.5 9v11.5h13V9M10 20.5v-6h4v6",
  briefcase: "M3.5 7.5h17v12h-17zM9 7.5V5a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2.5M3.5 13h17",
  globe: "M12 3a9 9 0 1 1 0 18 9 9 0 0 1 0-18zM3 12h18M12 3c2.5 2.4 3.8 5.4 3.8 9s-1.3 6.6-3.8 9c-2.5-2.4-3.8-5.4-3.8-9S9.5 5.4 12 3z",
  building: "M3 21h18M5 21V9l7-5 7 5v12M9 21v-5h6v5M9 11h.01M15 11h.01",
  pulse: "M3 12h4l2.5-6 5 12 2.5-6h4",
  sun: "M12 7.5a4.5 4.5 0 1 1 0 9 4.5 4.5 0 0 1 0-9zM12 2v2M12 20v2M4.2 4.2l1.4 1.4M18.4 18.4l1.4 1.4M2 12h2M20 12h2M4.2 19.8l1.4-1.4M18.4 5.6l1.4-1.4",
  chart: "M4 20V10M10 20V4M16 20v-7M22 20H2",
  link: "M10 14a4 4 0 0 0 5.7 0l3-3a4 4 0 0 0-5.7-5.7l-1 1M14 10a4 4 0 0 0-5.7 0l-3 3a4 4 0 0 0 5.7 5.7l1-1",
  key: "M15.5 3a5.5 5.5 0 1 1-4.9 8L3 18.6V21h3v-2h2v-2h2l1.1-1.1A5.5 5.5 0 0 1 15.5 3zM17 7h.01",
  file: "M14 2.5H6.5A1.5 1.5 0 0 0 5 4v16a1.5 1.5 0 0 0 1.5 1.5h11A1.5 1.5 0 0 0 19 20V7.5L14 2.5zM14 2.5v5h5M9 17v-3M12 17v-6M15 17v-2",
  cursor: "M5 3l14 7-6 2-2 6-6-15z",
  layers: "M12 3 2.5 8 12 13l9.5-5L12 3zM2.5 12.5 12 17.5l9.5-5M2.5 16.5 12 21.5l9.5-5",
  gate: "M3 21h18M4 7.5h16M5 5.5h14M6 7.5V21M10 7.5V21M14 7.5V21M18 7.5V21M12 2.5v3M10.5 2.5h3",
  arrow: "M4.5 12h15M13.5 6l6 6-6 6",
  wallet: "M3.5 6.5A2 2 0 0 1 5.5 4.5h12v4M3.5 6.5v11a2 2 0 0 0 2 2h15v-11h-15a2 2 0 0 1-2-2zM16.5 14h.01",
} as const;
export type SmartIconName = keyof typeof PATHS;

export function SmartIcon({ name, className = "size-6" }: { name: SmartIconName; className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.7} strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden="true" focusable="false">
      <path d={PATHS[name]} />
    </svg>
  );
}

/** Partner mark: the verified official logo when one is stored, otherwise a neutral typographic wordmark (never a traced mark). */
export function PartnerBadge({ name, logo, verified, className = "" }: { name: string; logo?: string | null; verified?: number | boolean | null; className?: string }) {
  if (logo && verified) {
    // eslint-disable-next-line @next/next/no-img-element
    return <img src={logo} alt={name} width={96} height={28} loading="lazy" decoding="async" className={`h-7 w-auto max-w-24 object-contain ${className}`} />;
  }
  return <span dir="ltr" className={`inline-flex min-h-7 items-center rounded-md border border-line bg-surface px-2 text-xs font-bold tracking-wide text-ink ${className}`}>{name}</span>;
}
