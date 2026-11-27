// ─────────────────────────────────────────────────────────────
//  Small line icons for Vancouver and Hong Kong.
//  Use them anywhere:  <Icon name="maple" />
//  They take the colour of the text around them.
// ─────────────────────────────────────────────────────────────

const ICONS = {
  // ── Vancouver, BC ──
  maple: { // Canadian maple leaf
    label: "Maple leaf",
    d: "M12 2.5l1.5 3.8 2.3-.9-.7 4.3 3.6-1.6-.8 3 2.6 1-3.6 3.1.9 1.9-4.6-.5-.5 4.4h-1.4l-.5-4.4-4.6.5.9-1.9L3.6 12l2.6-1-.8-3 3.6 1.6-.7-4.3 2.3.9z",
  },
  mountains: { // North Shore mountains
    label: "North Shore mountains",
    d: "M2 19l6-10 3 4.5L14.5 7 22 19zM12.4 10.2L14.5 7l2.2 3.4-1.1-.6-1.1.9-1-.9z",
  },
  bridge: { // Lions Gate Bridge
    label: "Lions Gate Bridge",
    d: "M1.5 16h21M7 16V5.5M17 16V5.5M1.5 13C4 11.5 6 8.5 7 5.5c1.6 5.2 8.4 5.2 10 0 1 3 3 6 5.5 7.5M10 9.6V16M12 10.1V16M14 9.6V16M2 19.5c1.5-.8 3-.8 4.5 0s3 .8 4.5 0 3-.8 4.5 0 3 .8 4.5 0",
  },
  rain: { // the famous Vancouver rain
    label: "Umbrella",
    d: "M3 12a9 9 0 0118 0zM12 12v6.5a2 2 0 01-4 0M7 3.5l-.8 1.6M17.5 3.5l-.8 1.6M12 1v1.5",
  },
  // ── Hong Kong ──
  bauhinia: { // the bauhinia flower
    label: "Bauhinia flower",
    d: "M12 12C9.8 9.6 9.9 5.4 12 3.2c2.1 2.2 2.2 6.4 0 8.8zM12 12c-.8 3.3-4.5 5.5-7.4 4.9.1-3 3.5-5.6 7.4-4.9zM12 12c3.9-.7 7.3 1.9 7.4 4.9-2.9.6-6.6-1.6-7.4-4.9zM12 12c-3-1.7-4.2-5.8-2.8-8.5M12 12c3-1.7 4.2-5.8 2.8-8.5",
  },
  junk: { // junk boat in the harbour
    label: "Junk boat",
    d: "M3 16h18l-2.2 3H5.2zM12 16V3M12 4c3 1 5.5 4.6 6.3 11H12M12 6.5c-2.2.9-4 4-4.6 8.5H12M12 7.6h4.6M12 10.8h5.5M2 21.5c1.7-.8 3.3-.8 5 0s3.3.8 5 0 3.3-.8 5 0 3.3.8 5 0",
  },
  tram: { // the "ding ding" double-decker tram
    label: "Ding ding tram",
    d: "M5.5 4.5h13a1 1 0 011 1V18h-15V5.5a1 1 0 011-1zM7 7h10v3H7zM7 12h4v6H7zM13 12h4v3h-4zM10.3 7v3M13.7 7v3M12 4.5L9.5 1.5M4 18h16M8 20.5a1 1 0 100-.01M16 20.5a1 1 0 100-.01",
  },
  dimsum: { // bamboo steamer basket
    label: "Dim sum basket",
    d: "M3 11a9 3 0 0118 0 9 3 0 01-18 0zM3 11v4.5a9 3 0 0018 0V11M3 13.5a9 3 0 0018 0M9 6.5c.8-.8.8-1.7 0-2.5M12 6.5c.8-.8.8-1.7 0-2.5M15 6.5c.8-.8.8-1.7 0-2.5",
  },
} as const;

export type IconName = keyof typeof ICONS;
export const ICON_NAMES = Object.keys(ICONS) as IconName[];

export default function Icon({ name, size = 18, title }: { name: IconName; size?: number; title?: boolean }) {
  const icon = ICONS[name];
  return (
    <svg
      className="icon" width={size} height={size} viewBox="0 0 24 24" fill="none"
      stroke="currentColor" strokeWidth={1.5} strokeLinecap="round" strokeLinejoin="round"
      role={title ? "img" : undefined} aria-hidden={title ? undefined : true}
      aria-label={title ? icon.label : undefined}
    >
      {title && <title>{icon.label}</title>}
      <path d={icon.d} />
    </svg>
  );
}
