import Link from "next/link";

export function Logo({ compact = false }: { compact?: boolean }) {
  return (
    <Link href="/" className="group inline-flex items-center gap-2.5">
      <span className="relative inline-flex h-8 w-8 items-center justify-center">
        <svg viewBox="0 0 32 32" className="h-8 w-8">
          <defs>
            <linearGradient id="lg" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0" stopColor="#9db0ff" />
              <stop offset="0.5" stopColor="#6d8cff" />
              <stop offset="1" stopColor="#3ddc97" />
            </linearGradient>
          </defs>
          <path
            d="M16 3 4 10v12l12 7 12-7V10z"
            fill="none"
            stroke="url(#lg)"
            strokeWidth="1.8"
            strokeLinejoin="round"
          />
          <path d="M4 10l12 7 12-7M16 17v12" stroke="url(#lg)" strokeWidth="1.4" fill="none" opacity="0.7" />
        </svg>
        <span className="absolute inset-0 -z-10 rounded-full bg-accent/30 blur-xl opacity-0 transition-opacity group-hover:opacity-100" />
      </span>
      {!compact && (
        <span className="text-[1.05rem] font-semibold tracking-tight">
          Arq<span className="text-accent-soft">Vision</span>
        </span>
      )}
    </Link>
  );
}
