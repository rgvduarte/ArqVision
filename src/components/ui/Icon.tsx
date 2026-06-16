import type { SVGProps } from "react";

// Minimal, dependency-free icon set (stroked, 24px grid) used across the app.

type IconProps = SVGProps<SVGSVGElement> & { size?: number };

function Base({ size = 20, children, ...props }: IconProps & { children: React.ReactNode }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.6}
      strokeLinecap="round"
      strokeLinejoin="round"
      {...props}
    >
      {children}
    </svg>
  );
}

export const Icons = {
  cube: (p: IconProps) => (
    <Base {...p}>
      <path d="M12 2 3 7v10l9 5 9-5V7z" />
      <path d="M3 7l9 5 9-5M12 12v10" />
    </Base>
  ),
  upload: (p: IconProps) => (
    <Base {...p}>
      <path d="M12 16V4M7 9l5-5 5 5" />
      <path d="M4 17v2a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-2" />
    </Base>
  ),
  orbit: (p: IconProps) => (
    <Base {...p}>
      <circle cx="12" cy="12" r="3" />
      <ellipse cx="12" cy="12" rx="10" ry="4.5" transform="rotate(30 12 12)" />
    </Base>
  ),
  walk: (p: IconProps) => (
    <Base {...p}>
      <circle cx="13" cy="4" r="1.6" />
      <path d="M11 21l1.5-6L9 12l1-5 3 1 2 3" />
      <path d="M12.5 15 9 21M14 9l3 1" />
    </Base>
  ),
  layers: (p: IconProps) => (
    <Base {...p}>
      <path d="m12 3 9 5-9 5-9-5 9-5Z" />
      <path d="m3 13 9 5 9-5" />
    </Base>
  ),
  ruler: (p: IconProps) => (
    <Base {...p}>
      <path d="M3 8 8 3l13 13-5 5z" />
      <path d="M7 8l1.5 1.5M10 11l1.5 1.5M13 14l1.5 1.5" />
    </Base>
  ),
  slice: (p: IconProps) => (
    <Base {...p}>
      <path d="M3 12h18" />
      <path d="M6 12V6l12-3v9M6 12v6l12 3v-9" opacity={0.5} />
    </Base>
  ),
  sun: (p: IconProps) => (
    <Base {...p}>
      <circle cx="12" cy="12" r="4" />
      <path d="M12 2v2M12 20v2M2 12h2M20 12h2M5 5l1.5 1.5M17.5 17.5 19 19M19 5l-1.5 1.5M6.5 17.5 5 19" />
    </Base>
  ),
  palette: (p: IconProps) => (
    <Base {...p}>
      <path d="M12 3a9 9 0 1 0 0 18c1 0 1.5-.8 1.5-1.5 0-1.6 1.3-2 2.5-2H18a3 3 0 0 0 3-3 8 8 0 0 0-9-8.5Z" />
      <circle cx="7.5" cy="11" r="1" />
      <circle cx="10" cy="7.5" r="1" />
      <circle cx="14.5" cy="7.5" r="1" />
    </Base>
  ),
  sofa: (p: IconProps) => (
    <Base {...p}>
      <path d="M4 11V8a2 2 0 0 1 2-2h12a2 2 0 0 1 2 2v3" />
      <path d="M2 13a2 2 0 0 1 2-2 2 2 0 0 1 2 2v3h12v-3a2 2 0 0 1 4 0v5H2z" />
    </Base>
  ),
  fullscreen: (p: IconProps) => (
    <Base {...p}>
      <path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5" />
    </Base>
  ),
  info: (p: IconProps) => (
    <Base {...p}>
      <circle cx="12" cy="12" r="9" />
      <path d="M12 11v5M12 8h.01" />
    </Base>
  ),
  vr: (p: IconProps) => (
    <Base {...p}>
      <rect x="2" y="7" width="20" height="10" rx="3" />
      <path d="M8 17c0-1.5 1-2.5 2-2.5h0c1 0 2 1 2 2.5M12 17c0-1.5 1-2.5 2-2.5h0c1 0 2 1 2 2.5" />
    </Base>
  ),
  building: (p: IconProps) => (
    <Base {...p}>
      <path d="M5 21V4a1 1 0 0 1 1-1h7a1 1 0 0 1 1 1v17" />
      <path d="M14 9h4a1 1 0 0 1 1 1v11M3 21h18M8 7h2M8 11h2M8 15h2" />
    </Base>
  ),
  close: (p: IconProps) => (
    <Base {...p}>
      <path d="M6 6l12 12M18 6 6 18" />
    </Base>
  ),
  check: (p: IconProps) => (
    <Base {...p}>
      <path d="M4 12.5 9 17l11-11" />
    </Base>
  ),
  arrow: (p: IconProps) => (
    <Base {...p}>
      <path d="M5 12h14M13 6l6 6-6 6" />
    </Base>
  ),
  sparkles: (p: IconProps) => (
    <Base {...p}>
      <path d="M12 3l1.8 4.7L18.5 9.5 13.8 11.3 12 16l-1.8-4.7L5.5 9.5 10.2 7.7z" />
      <path d="M19 14l.8 2 2 .8-2 .8-.8 2-.8-2-2-.8 2-.8z" />
    </Base>
  ),
  chart: (p: IconProps) => (
    <Base {...p}>
      <path d="M3 3v18h18" />
      <path d="M7 14l3-3 3 2 4-5" />
    </Base>
  ),
  users: (p: IconProps) => (
    <Base {...p}>
      <circle cx="9" cy="8" r="3" />
      <path d="M3 20a6 6 0 0 1 12 0M16 6a3 3 0 0 1 0 6M21 20a6 6 0 0 0-4-5.6" />
    </Base>
  ),
};

export type IconName = keyof typeof Icons;
