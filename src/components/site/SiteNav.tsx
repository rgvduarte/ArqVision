import Link from "next/link";
import { Logo } from "@/components/ui/Logo";

const links = [
  { href: "#product", label: "Product" },
  { href: "#workflow", label: "How it works" },
  { href: "#ecosystem", label: "Ecosystem" },
  { href: "#pricing", label: "Pricing" },
];

export function SiteNav() {
  return (
    <header className="fixed inset-x-0 top-0 z-50">
      <div className="mx-auto mt-4 flex max-w-6xl items-center justify-between rounded-2xl glass px-4 py-2.5 sm:px-5">
        <Logo />
        <nav className="hidden items-center gap-1 md:flex">
          {links.map((l) => (
            <a
              key={l.href}
              href={l.href}
              className="rounded-full px-3.5 py-1.5 text-sm text-white/60 transition-colors hover:bg-white/5 hover:text-white"
            >
              {l.label}
            </a>
          ))}
        </nav>
        <div className="flex items-center gap-2">
          <Link href="/dashboard" className="hidden text-sm text-white/70 hover:text-white sm:inline-flex px-3 py-1.5">
            Sign in
          </Link>
          <Link href="/dashboard" className="btn-primary">
            Open Studio
          </Link>
        </div>
      </div>
    </header>
  );
}
