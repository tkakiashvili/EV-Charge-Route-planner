export type IconName =
  | "pin"
  | "flag"
  | "bolt"
  | "clock"
  | "road"
  | "battery"
  | "speed"
  | "shield"
  | "corridor"
  | "line"
  | "plug"
  | "signal"
  | "tag"
  | "globe"
  | "car"
  | "stop"
  | "sun"
  | "moon";

const paths: Record<IconName, React.ReactNode> = {
  pin: (
    <>
      <path d="M12 21s-7-6.2-7-11.5a7 7 0 0 1 14 0C19 14.8 12 21 12 21z" />
      <circle cx="12" cy="9.5" r="2.5" fill="currentColor" stroke="none" />
    </>
  ),
  flag: (
    <>
      <path d="M6 21V3.5" />
      <path d="M6 4h12l-2.5 4L18 12H6z" fill="currentColor" />
    </>
  ),
  bolt: <path d="M13.5 2 4.5 13.5h6.5L10 22l9-11.5h-6.5z" fill="currentColor" strokeLinejoin="round" />,
  clock: (
    <>
      <circle cx="12" cy="12" r="9" />
      <path d="M12 7v5l3.5 2" />
    </>
  ),
  road: <path d="M8.5 3 5 21M15.5 3 19 21M12 4v3M12 10.5v3M12 17v3" />,
  battery: (
    <>
      <rect x="2.5" y="7" width="17" height="10" rx="2" />
      <path d="M22 10.5v3" />
      <rect x="5" y="9.5" width="8" height="5" rx="0.5" fill="currentColor" stroke="none" />
    </>
  ),
  speed: (
    <>
      <path d="M3.5 17a8.5 8.5 0 1 1 17 0" />
      <path d="m12 17 4.5-5.5" />
      <circle cx="12" cy="17" r="1.8" fill="currentColor" stroke="none" />
    </>
  ),
  shield: (
    <>
      <path d="M12 3 19 6v5c0 5-3.5 8.5-7 10-3.5-1.5-7-5-7-10V6z" />
      <path d="M9 12h6" />
    </>
  ),
  corridor: (
    <>
      <path d="M3 6h18M3 18h18" strokeDasharray="3 3" />
      <path d="M3 12h18" />
      <circle cx="9" cy="9" r="1.6" fill="currentColor" stroke="none" />
      <circle cx="15" cy="14.5" r="1.6" fill="currentColor" stroke="none" />
    </>
  ),
  line: (
    <>
      <path d="M6 18 18 6" />
      <circle cx="5" cy="19" r="2.2" fill="currentColor" stroke="none" />
      <circle cx="19" cy="5" r="2.2" fill="currentColor" stroke="none" />
    </>
  ),
  plug: <path d="M9 3v5M15 3v5M6 8h12v3a6 6 0 0 1-12 0zM12 17v4" />,
  signal: (
    <>
      <path d="M4.5 10a10.5 10.5 0 0 1 15 0M7.5 13.5a6 6 0 0 1 9 0" />
      <circle cx="12" cy="17.5" r="1.6" fill="currentColor" stroke="none" />
      <path d="M4 4l16 16" />
    </>
  ),
  tag: (
    <>
      <path d="M3 12V4h8l10 10-8 8z" />
      <circle cx="7.5" cy="8" r="1.6" fill="currentColor" stroke="none" />
    </>
  ),
  globe: (
    <>
      <circle cx="12" cy="12" r="9" />
      <path d="M3 12h18M12 3c3 3.2 3 14.8 0 18M12 3c-3 3.2-3 14.8 0 18" />
    </>
  ),
  car: (
    <>
      <path d="M4 16v-4l2-5h12l2 5v4z" />
      <circle cx="7.5" cy="16.5" r="1.8" fill="currentColor" stroke="none" />
      <circle cx="16.5" cy="16.5" r="1.8" fill="currentColor" stroke="none" />
    </>
  ),
  stop: (
    <>
      <circle cx="12" cy="12" r="9" />
      <path d="M8.5 8.5l7 7M15.5 8.5l-7 7" />
    </>
  ),
  sun: (
    <>
      <circle cx="12" cy="12" r="4" fill="currentColor" />
      <path d="M12 2.5v2.5M12 19v2.5M2.5 12H5M19 12h2.5M5.3 5.3l1.8 1.8M16.9 16.9l1.8 1.8M5.3 18.7l1.8-1.8M16.9 7.1l1.8-1.8" />
    </>
  ),
  moon: <path d="M20 14.5A8 8 0 0 1 9.5 4a8 8 0 1 0 10.5 10.5z" fill="currentColor" />,
};

export function Icon({ name, size = 20, className }: { name: IconName; size?: number; className?: string }) {
  return (
    <svg
      className={className ? `icon ${className}` : "icon"}
      viewBox="0 0 24 24"
      width={size}
      height={size}
      fill="none"
      stroke="currentColor"
      strokeWidth={2.2}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      {paths[name]}
    </svg>
  );
}
