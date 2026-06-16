import Link from "next/link";
import { SiteNav } from "@/components/site/SiteNav";
import { Logo } from "@/components/ui/Logo";
import { Icons } from "@/components/ui/Icon";
import { SUPPORTED_FORMATS } from "@/lib/types";

const features = [
  { icon: Icons.cube, title: "Premium browser viewer", body: "Orbit, walk and first-person navigation with floor & room jumps, a mini-map and fullscreen — no plugins, no downloads." },
  { icon: Icons.ruler, title: "Measure & section", body: "Real-time distance, height and area measurement plus live cut-sections for architectural review." },
  { icon: Icons.info, title: "BIM intelligence", body: "Every wall, door and window is selectable, surfacing dimensions, materials, cost and parameters from IFC." },
  { icon: Icons.palette, title: "Material configurator", body: "Swap flooring, wall finishes and kitchen materials instantly — perfect for client approvals." },
  { icon: Icons.sun, title: "Dynamic lighting", body: "Morning, afternoon, sunset and night presets with reflections and soft shadows." },
  { icon: Icons.vr, title: "Meta Quest 3 ready", body: "Optimized geometry streams straight to VR & mixed-reality at 72–90 FPS, full scale." },
];

const workflow = [
  { step: "01", title: "Upload", body: "Drop an IFC, RVT, SKP, FBX, OBJ or GLB file. A cloud project is created automatically." },
  { step: "02", title: "Process", body: "The AI engine detects rooms and elements, then optimizes geometry for the web and VR." },
  { step: "03", title: "Explore", body: "Share a link. Clients walk through in a browser, on mobile or in a headset — in minutes." },
];

const ecosystem = [
  { tag: "Cloud", icon: Icons.cube, title: "ArqVision Cloud", body: "The browser-based studio: upload, process, configure and share immersive walkthroughs." },
  { tag: "VR", icon: Icons.vr, title: "ArqVision VR", body: "Native Meta Quest 3 app with teleport, smooth locomotion, mixed-reality tabletop & site review." },
  { tag: "API", icon: Icons.layers, title: "ArqVision API", body: "REST + GraphQL endpoints exposing BIM data for Buildity AI, ERP and construction platforms." },
];

const plans = [
  { name: "Starter", price: "€0", cadence: "to begin", features: ["5 projects", "2 GB storage", "Browser viewer", "Shareable links"], cta: "Start free", highlight: false },
  { name: "Professional", price: "€49", cadence: "per seat / month", features: ["50 projects", "100 GB storage", "VR & mixed reality", "Material configurator", "Collaboration & comments"], cta: "Go Professional", highlight: true },
  { name: "Enterprise", price: "Custom", cadence: "let's talk", features: ["Unlimited projects", "SSO & roles", "API & GraphQL access", "Buildity AI integration", "Dedicated support"], cta: "Contact sales", highlight: false },
];

export default function Home() {
  return (
    <div className="relative overflow-hidden">
      <SiteNav />

      {/* Hero */}
      <section className="relative grid-bg">
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-b from-transparent via-ink-950/40 to-ink-950" />
        <div className="relative mx-auto max-w-6xl px-5 pb-24 pt-40 text-center sm:pt-48">
          <span className="chip mx-auto animate-fade-up">
            <Icons.sparkles size={14} className="text-accent-soft" />
            From model to immersive experience in under 5 minutes
          </span>
          <h1 className="mx-auto mt-6 max-w-4xl text-4xl font-semibold leading-[1.05] tracking-tight text-gradient animate-fade-up sm:text-6xl">
            Turn architecture into immersive experience.
          </h1>
          <p className="mx-auto mt-6 max-w-2xl text-base text-white/55 animate-fade-up sm:text-lg">
            Upload a BIM or 3D model and instantly explore it in the browser, on mobile,
            or inside Meta Quest&nbsp;3 — at full scale. As simple as uploading a video.
          </p>
          <div className="mt-9 flex flex-wrap items-center justify-center gap-3 animate-fade-up">
            <Link href="/dashboard" className="btn-primary px-6 py-3 text-base">
              <Icons.upload size={18} /> Open the Studio
            </Link>
            <Link href="/viewer/villa-aurora" className="btn-ghost px-6 py-3 text-base">
              <Icons.cube size={18} /> Try a live walkthrough
            </Link>
          </div>

          {/* Hero viewer mock */}
          <div className="relative mx-auto mt-16 max-w-5xl animate-fade-up">
            <div className="glass-strong overflow-hidden rounded-3xl p-2 shadow-glass">
              <div className="relative aspect-[16/9] overflow-hidden rounded-2xl bg-gradient-to-br from-ink-800 to-ink-900">
                <div className="absolute inset-0 grid-bg opacity-40" />
                <BlueprintArt />
                <div className="absolute left-4 top-4 flex gap-1.5">
                  <span className="h-2.5 w-2.5 rounded-full bg-white/20" />
                  <span className="h-2.5 w-2.5 rounded-full bg-white/20" />
                  <span className="h-2.5 w-2.5 rounded-full bg-white/20" />
                </div>
                <div className="absolute bottom-4 left-1/2 flex -translate-x-1/2 gap-2 rounded-full glass px-3 py-2">
                  {[Icons.orbit, Icons.walk, Icons.layers, Icons.ruler, Icons.sun].map((I, i) => (
                    <span key={i} className="grid h-8 w-8 place-items-center rounded-lg text-white/70">
                      <I size={17} />
                    </span>
                  ))}
                </div>
              </div>
            </div>
          </div>

          {/* Format strip */}
          <div className="mt-12">
            <p className="label">Imports natively</p>
            <div className="mt-4 flex flex-wrap items-center justify-center gap-2">
              {SUPPORTED_FORMATS.map((f) => (
                <span key={f} className="rounded-lg border border-white/10 bg-white/[0.03] px-3 py-1.5 font-mono text-xs text-white/50">
                  {f}
                </span>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Workflow */}
      <section id="workflow" className="mx-auto max-w-6xl px-5 py-24">
        <SectionHead eyebrow="Workflow" title="Upload. Process. Explore." sub="A single, magical pipeline. No technical knowledge required." />
        <div className="mt-12 grid gap-5 md:grid-cols-3">
          {workflow.map((w) => (
            <div key={w.step} className="glass rounded-2xl p-7">
              <span className="font-mono text-sm text-accent-soft">{w.step}</span>
              <h3 className="mt-3 text-xl font-semibold">{w.title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-white/55">{w.body}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Features */}
      <section id="product" className="mx-auto max-w-6xl px-5 py-12">
        <SectionHead eyebrow="The viewer" title="Everything you need to present a building." sub="A premium, real-time experience that works straight from a URL." />
        <div className="mt-12 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {features.map((f) => (
            <div key={f.title} className="group glass rounded-2xl p-6 transition-colors hover:bg-white/[0.06]">
              <span className="inline-flex h-11 w-11 items-center justify-center rounded-xl bg-accent/15 text-accent-soft transition-transform group-hover:scale-110">
                <f.icon size={22} />
              </span>
              <h3 className="mt-4 text-lg font-semibold">{f.title}</h3>
              <p className="mt-1.5 text-sm leading-relaxed text-white/55">{f.body}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Ecosystem */}
      <section id="ecosystem" className="mx-auto max-w-6xl px-5 py-24">
        <SectionHead eyebrow="Ecosystem" title="One model. Three surfaces." sub="Cloud, VR and API — built on a single shared building model." />
        <div className="mt-12 grid gap-5 md:grid-cols-3">
          {ecosystem.map((e) => (
            <div key={e.title} className="glass relative overflow-hidden rounded-2xl p-7">
              <div className="absolute -right-8 -top-8 h-28 w-28 rounded-full bg-accent/10 blur-2xl" />
              <span className="chip">{e.tag}</span>
              <span className="mt-5 inline-flex h-12 w-12 items-center justify-center rounded-2xl bg-white/5 text-accent-soft">
                <e.icon size={24} />
              </span>
              <h3 className="mt-4 text-xl font-semibold">{e.title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-white/55">{e.body}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Pricing */}
      <section id="pricing" className="mx-auto max-w-6xl px-5 py-12">
        <SectionHead eyebrow="Pricing" title="Plans that scale with you." sub="From a single architect to enterprise construction teams." />
        <div className="mt-12 grid gap-5 lg:grid-cols-3">
          {plans.map((p) => (
            <div
              key={p.name}
              className={`relative rounded-2xl p-7 ${p.highlight ? "glass-strong ring-1 ring-accent/40 shadow-glow" : "glass"}`}
            >
              {p.highlight && (
                <span className="absolute -top-3 left-7 rounded-full bg-accent px-3 py-1 text-xs font-semibold text-ink-950">
                  Most popular
                </span>
              )}
              <h3 className="text-lg font-semibold">{p.name}</h3>
              <div className="mt-3 flex items-baseline gap-1.5">
                <span className="text-3xl font-semibold tracking-tight">{p.price}</span>
                <span className="text-sm text-white/45">{p.cadence}</span>
              </div>
              <ul className="mt-6 space-y-2.5">
                {p.features.map((f) => (
                  <li key={f} className="flex items-center gap-2.5 text-sm text-white/70">
                    <Icons.check size={16} className="text-signal-green" /> {f}
                  </li>
                ))}
              </ul>
              <Link
                href="/dashboard"
                className={`mt-7 w-full ${p.highlight ? "btn-primary" : "btn-ghost"}`}
              >
                {p.cta}
              </Link>
            </div>
          ))}
        </div>
      </section>

      {/* CTA */}
      <section className="mx-auto max-w-6xl px-5 py-24">
        <div className="glass-strong relative overflow-hidden rounded-3xl px-8 py-16 text-center">
          <div className="absolute inset-0 grid-bg opacity-30" />
          <div className="relative">
            <h2 className="mx-auto max-w-2xl text-3xl font-semibold tracking-tight text-gradient sm:text-4xl">
              Your next client presentation is one upload away.
            </h2>
            <Link href="/dashboard" className="btn-primary mt-8 px-7 py-3 text-base">
              Open the Studio <Icons.arrow size={18} />
            </Link>
          </div>
        </div>
      </section>

      <footer className="border-t border-white/5">
        <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-4 px-5 py-10 sm:flex-row">
          <Logo />
          <p className="text-sm text-white/40">© {new Date().getFullYear()} ArqVision. Immersive architecture, in minutes.</p>
        </div>
      </footer>
    </div>
  );
}

function SectionHead({ eyebrow, title, sub }: { eyebrow: string; title: string; sub: string }) {
  return (
    <div className="mx-auto max-w-2xl text-center">
      <p className="label">{eyebrow}</p>
      <h2 className="mt-3 text-3xl font-semibold tracking-tight text-gradient sm:text-4xl">{title}</h2>
      <p className="mt-3 text-white/55">{sub}</p>
    </div>
  );
}

// Lightweight isometric blueprint illustration for the hero (pure SVG).
function BlueprintArt() {
  return (
    <svg viewBox="0 0 800 450" className="absolute inset-0 h-full w-full opacity-90">
      <g stroke="#6d8cff" strokeWidth="1.4" fill="none" opacity="0.85">
        <path d="M400 90 600 200 600 330 400 440 200 330 200 200Z" />
        <path d="M400 90 400 230M400 230 200 330M400 230 600 330" opacity="0.5" />
        <path d="M260 235 400 315 540 235 400 155Z" fill="#6d8cff" fillOpacity="0.06" />
        <path d="M300 258 300 330M360 292 360 364M440 292 440 364M500 258 500 330" opacity="0.4" />
      </g>
      <g fill="#3ddc97">
        <circle cx="400" cy="90" r="3.5" />
        <circle cx="600" cy="200" r="3.5" />
        <circle cx="200" cy="200" r="3.5" />
      </g>
    </svg>
  );
}
