"use client";

import { useState } from "react";
import Link from "next/link";
import { Icons } from "@/components/ui/Icon";
import { Logo } from "@/components/ui/Logo";
import { useViewer, type Tool } from "@/lib/viewer-store";
import { LIGHTING } from "@/lib/lighting";
import { MATERIAL_SLOTS, STAGING_PRESETS } from "@/lib/mock-data";
import { BUILDING } from "@/lib/building";
import type { LightingPreset, Project } from "@/lib/types";

type Panel = "none" | "light" | "material" | "staging";

export function ViewerOverlay({ project, onFullscreen }: { project: Project; onFullscreen: () => void }) {
  const [panel, setPanel] = useState<Panel>("none");
  const realEstate = useViewer((s) => s.realEstateMode);

  if (realEstate) return <RealEstateOverlay project={project} />;

  return (
    <>
      <TopBar project={project} onFullscreen={onFullscreen} />
      <Toolbar />
      <RightDock panel={panel} setPanel={setPanel} />
      <FloorRoomNav project={project} />
      <MiniMap project={project} />
      <Inspector project={project} />
      <SectionControl />
    </>
  );
}

/* ---------------- Top bar ---------------- */

function TopBar({ project, onFullscreen }: { project: Project; onFullscreen: () => void }) {
  const toggleRealEstate = useViewer((s) => s.toggleRealEstate);
  return (
    <div className="pointer-events-none absolute inset-x-0 top-0 z-20 flex items-start justify-between p-4">
      <div className="pointer-events-auto flex items-center gap-3 rounded-2xl glass px-3 py-2">
        <Link href="/dashboard" className="btn-icon h-9 w-9">
          <Icons.arrow size={18} className="rotate-180" />
        </Link>
        <div className="pr-2">
          <p className="text-sm font-semibold leading-tight">{project.name}</p>
          <p className="text-xs text-white/45">{project.client}</p>
        </div>
      </div>

      <div className="pointer-events-auto flex items-center gap-2">
        <button onClick={toggleRealEstate} className="btn-ghost h-10 px-3.5">
          <Icons.building size={17} /> <span className="hidden sm:inline">Real estate</span>
        </button>
        <Link href="#" className="btn-ghost h-10 px-3.5" aria-disabled>
          <Icons.vr size={17} /> <span className="hidden sm:inline">View in VR</span>
        </Link>
        <button onClick={onFullscreen} className="btn-icon">
          <Icons.fullscreen size={18} />
        </button>
      </div>
    </div>
  );
}

/* ---------------- Left toolbar ---------------- */

function Toolbar() {
  const navMode = useViewer((s) => s.navMode);
  const setNavMode = useViewer((s) => s.setNavMode);
  const tool = useViewer((s) => s.tool);
  const setTool = useViewer((s) => s.setTool);
  const clearMeasure = useViewer((s) => s.clearMeasure);

  const toggleTool = (t: Tool) => {
    setTool(tool === t ? "none" : t);
    if (t === "measure") clearMeasure();
  };

  return (
    <div className="absolute left-4 top-1/2 z-20 flex -translate-y-1/2 flex-col gap-2 rounded-2xl glass p-2">
      <ToolBtn label="Orbit" active={navMode === "orbit"} onClick={() => setNavMode("orbit")}><Icons.orbit size={19} /></ToolBtn>
      <ToolBtn label="Walk" active={navMode === "walk"} onClick={() => setNavMode("walk")}><Icons.walk size={19} /></ToolBtn>
      <div className="my-0.5 h-px bg-white/10" />
      <ToolBtn label="Measure" active={tool === "measure"} onClick={() => toggleTool("measure")}><Icons.ruler size={19} /></ToolBtn>
      <ToolBtn label="Section" active={tool === "section"} onClick={() => toggleTool("section")}><Icons.slice size={19} /></ToolBtn>
    </div>
  );
}

function ToolBtn({ children, label, active, onClick }: { children: React.ReactNode; label: string; active: boolean; onClick: () => void }) {
  return (
    <button onClick={onClick} data-active={active} className="btn-icon group relative" aria-label={label}>
      {children}
      <span className="pointer-events-none absolute left-12 whitespace-nowrap rounded-md bg-ink-800 px-2 py-1 text-xs text-white/80 opacity-0 transition-opacity group-hover:opacity-100">
        {label}
      </span>
    </button>
  );
}

/* ---------------- Right dock (environment panels) ---------------- */

function RightDock({ panel, setPanel }: { panel: Panel; setPanel: (p: Panel) => void }) {
  const toggle = (p: Panel) => setPanel(panel === p ? "none" : p);
  return (
    <div className="absolute right-4 top-1/2 z-20 flex -translate-y-1/2 items-center gap-3">
      {panel !== "none" && (
        <div className="w-64 rounded-2xl glass-strong p-4 animate-fade-up">
          {panel === "light" && <LightingPanel />}
          {panel === "material" && <MaterialPanel />}
          {panel === "staging" && <StagingPanel />}
        </div>
      )}
      <div className="flex flex-col gap-2 rounded-2xl glass p-2">
        <ToolBtn label="Lighting" active={panel === "light"} onClick={() => toggle("light")}><Icons.sun size={19} /></ToolBtn>
        <ToolBtn label="Materials" active={panel === "material"} onClick={() => toggle("material")}><Icons.palette size={19} /></ToolBtn>
        <ToolBtn label="Staging" active={panel === "staging"} onClick={() => toggle("staging")}><Icons.sofa size={19} /></ToolBtn>
      </div>
    </div>
  );
}

function LightingPanel() {
  const lighting = useViewer((s) => s.lighting);
  const setLighting = useViewer((s) => s.setLighting);
  const presets = Object.keys(LIGHTING) as LightingPreset[];
  return (
    <div>
      <p className="label">Lighting</p>
      <div className="mt-3 grid grid-cols-2 gap-2">
        {presets.map((p) => (
          <button
            key={p}
            onClick={() => setLighting(p)}
            className={`rounded-xl border px-3 py-2.5 text-sm capitalize transition-colors ${
              lighting === p ? "border-accent bg-accent/15 text-white" : "border-white/10 bg-white/5 text-white/60 hover:text-white"
            }`}
          >
            {LIGHTING[p].label}
          </button>
        ))}
      </div>
    </div>
  );
}

function MaterialPanel() {
  const materials = useViewer((s) => s.materials);
  const setMaterial = useViewer((s) => s.setMaterial);
  return (
    <div className="space-y-4">
      <p className="label">Materials</p>
      {MATERIAL_SLOTS.map((slot) => (
        <div key={slot.id}>
          <p className="mb-2 text-sm text-white/70">{slot.surface}</p>
          <div className="flex flex-wrap gap-2">
            {slot.options.map((o) => {
              const active = (materials[slot.id] ?? slot.options[0].id) === o.id;
              return (
                <button
                  key={o.id}
                  onClick={() => setMaterial(slot.id, o.id)}
                  title={o.label}
                  className={`h-9 w-9 rounded-lg border-2 transition-transform hover:scale-110 ${active ? "border-accent" : "border-white/15"}`}
                  style={{ backgroundColor: o.hex }}
                />
              );
            })}
          </div>
        </div>
      ))}
    </div>
  );
}

function StagingPanel() {
  const staging = useViewer((s) => s.staging);
  const setStaging = useViewer((s) => s.setStaging);
  return (
    <div>
      <p className="label">Virtual staging</p>
      <div className="mt-3 space-y-2">
        {STAGING_PRESETS.map((p) => (
          <button
            key={p.id}
            onClick={() => setStaging(p.id)}
            className={`flex w-full items-center justify-between rounded-xl border px-3.5 py-2.5 text-sm transition-colors ${
              staging === p.id ? "border-accent bg-accent/15 text-white" : "border-white/10 bg-white/5 text-white/60 hover:text-white"
            }`}
          >
            {p.name}
            {staging === p.id && <Icons.check size={16} className="text-accent-soft" />}
          </button>
        ))}
      </div>
    </div>
  );
}

/* ---------------- Floor + room navigation ---------------- */

function FloorRoomNav({ project }: { project: Project }) {
  const activeFloor = useViewer((s) => s.activeFloor);
  const setActiveFloor = useViewer((s) => s.setActiveFloor);
  const flyTo = useViewer((s) => s.flyTo);

  const current = project.floors.find((f) => f.id === activeFloor) ?? project.floors[0];

  return (
    <div className="absolute bottom-4 left-4 z-20 flex items-end gap-3">
      {/* Floor selector */}
      <div className="rounded-2xl glass p-2">
        <p className="label px-2 pb-1.5 pt-1">Floors</p>
        <div className="flex flex-col gap-1">
          <button
            onClick={() => setActiveFloor(null)}
            className={`rounded-xl px-3 py-2 text-left text-sm transition-colors ${!activeFloor ? "bg-accent text-ink-950 font-semibold" : "text-white/60 hover:bg-white/5"}`}
          >
            All
          </button>
          {[...project.floors].reverse().map((f) => (
            <button
              key={f.id}
              onClick={() => setActiveFloor(f.id)}
              className={`rounded-xl px-3 py-2 text-left text-sm transition-colors ${activeFloor === f.id ? "bg-accent text-ink-950 font-semibold" : "text-white/60 hover:bg-white/5"}`}
            >
              {f.name}
            </button>
          ))}
        </div>
      </div>

      {/* Room jump */}
      <div className="max-w-xs rounded-2xl glass p-2">
        <p className="label px-2 pb-1.5 pt-1">Jump to room — {current.name}</p>
        <div className="flex flex-wrap gap-1.5 px-1 pb-1">
          {current.rooms.map((r) => (
            <button
              key={r.id}
              onClick={() => {
                setActiveFloor(current.id);
                flyTo(r.focus);
              }}
              className="rounded-lg bg-white/5 px-3 py-1.5 text-xs text-white/70 transition-colors hover:bg-white/10 hover:text-white"
            >
              {r.name} <span className="text-white/35">{r.area}m²</span>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}

/* ---------------- Mini map ---------------- */

function MiniMap({ project }: { project: Project }) {
  const activeFloor = useViewer((s) => s.activeFloor);
  const setActiveFloor = useViewer((s) => s.setActiveFloor);
  const flyTo = useViewer((s) => s.flyTo);
  const tool = useViewer((s) => s.tool);
  if (tool === "section") return null;

  const floorId = activeFloor ?? project.floors[0].id;
  const plan = BUILDING.find((f) => f.id === floorId) ?? BUILDING[0];
  const nav = project.floors.find((f) => f.id === floorId) ?? project.floors[0];

  // Building extents → SVG (top-down). World x:-6..6, z:-4.5..4.5.
  const pad = 6;
  const sx = (x: number) => ((x + 6) / 12) * 120 + pad;
  const sz = (z: number) => ((z + 4.5) / 9) * 90 + pad;

  return (
    <div className="absolute bottom-4 right-4 z-20 rounded-2xl glass p-3">
      <p className="label mb-2">{nav.name}</p>
      <svg viewBox={`0 0 ${120 + pad * 2} ${90 + pad * 2}`} className="h-28 w-36">
        {plan.rooms.map((r) => {
          const room = nav.rooms.find((rr) => rr.id === r.id);
          return (
            <g key={r.id} className="cursor-pointer" onClick={() => room && (setActiveFloor(floorId), flyTo(room.focus))}>
              <rect
                x={sx(r.minX)}
                y={sz(r.minZ)}
                width={(r.w / 12) * 120}
                height={(r.d / 9) * 90}
                rx={2}
                className="fill-white/[0.06] stroke-accent/40 transition-colors hover:fill-accent/20"
                strokeWidth={1}
              />
            </g>
          );
        })}
      </svg>
    </div>
  );
}

/* ---------------- Section slider ---------------- */

function SectionControl() {
  const tool = useViewer((s) => s.tool);
  const sectionHeight = useViewer((s) => s.sectionHeight);
  const setSectionHeight = useViewer((s) => s.setSectionHeight);
  if (tool !== "section") return null;

  return (
    <div className="absolute bottom-4 left-1/2 z-20 w-72 -translate-x-1/2 rounded-2xl glass px-4 py-3">
      <div className="flex items-center justify-between">
        <p className="label">Cut height</p>
        <span className="font-mono text-xs text-accent-soft">{sectionHeight.toFixed(1)} m</span>
      </div>
      <input
        type="range"
        min={0.4}
        max={6.4}
        step={0.1}
        value={sectionHeight}
        onChange={(e) => setSectionHeight(parseFloat(e.target.value))}
        className="mt-2 w-full accent-accent"
      />
    </div>
  );
}

/* ---------------- BIM inspector ---------------- */

function Inspector({ project }: { project: Project }) {
  const selected = useViewer((s) => s.selectedObjectId);
  const selectObject = useViewer((s) => s.selectObject);
  const obj = project.objects.find((o) => o.id === selected);
  if (!obj) return null;

  const rows = Object.entries(obj.properties).filter(([, v]) => v);

  return (
    <div className="absolute right-4 top-20 z-30 w-72 rounded-2xl glass-strong p-4 animate-fade-up">
      <div className="flex items-start justify-between">
        <div>
          <span className="chip">{obj.category}</span>
          <h3 className="mt-2 font-semibold leading-tight">{obj.name}</h3>
        </div>
        <button onClick={() => selectObject(null)} className="btn-icon h-8 w-8">
          <Icons.close size={16} />
        </button>
      </div>
      <dl className="mt-4 space-y-2">
        {rows.map(([k, v]) => (
          <div key={k} className="flex items-baseline justify-between gap-3 border-b border-white/5 pb-2 text-sm">
            <dt className="capitalize text-white/45">{k.replace(/([A-Z])/g, " $1")}</dt>
            <dd className="text-right font-medium text-white/85">{v}</dd>
          </div>
        ))}
      </dl>
      <p className="mt-3 flex items-center gap-1.5 text-xs text-white/40">
        <Icons.sparkles size={13} className="text-accent-soft" /> BIM data ready for Buildity AI
      </p>
    </div>
  );
}

/* ---------------- Real estate mode ---------------- */

function RealEstateOverlay({ project }: { project: Project }) {
  const toggleRealEstate = useViewer((s) => s.toggleRealEstate);
  const re = project.realEstate;
  return (
    <>
      <div className="absolute left-5 top-5 z-20">
        <Logo />
      </div>
      <button onClick={toggleRealEstate} className="absolute right-5 top-5 z-20 btn-ghost h-10 px-3.5">
        <Icons.close size={17} /> Exit
      </button>
      <div className="absolute bottom-6 left-6 z-20 max-w-sm rounded-3xl glass-strong p-6 animate-fade-up">
        <p className="label">For sale</p>
        <h2 className="mt-1 text-2xl font-semibold tracking-tight">{project.name}</h2>
        <p className="mt-2 text-sm leading-relaxed text-white/60">{re.description}</p>
        <div className="mt-5 grid grid-cols-3 gap-3">
          <Stat label="Area" value={`${re.area} m²`} />
          <Stat label="Bedrooms" value={String(re.bedrooms)} />
          <Stat label="Bathrooms" value={String(re.bathrooms)} />
        </div>
        {re.price && (
          <div className="mt-5 flex items-center justify-between rounded-2xl bg-accent/15 px-4 py-3">
            <span className="text-sm text-white/60">Guide price</span>
            <span className="text-lg font-semibold text-white">{re.price}</span>
          </div>
        )}
        <button className="btn-primary mt-4 w-full py-2.5">Request a viewing</button>
      </div>
    </>
  );
}

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-xl bg-white/5 px-3 py-2.5 text-center">
      <p className="text-base font-semibold">{value}</p>
      <p className="mt-0.5 text-[0.7rem] text-white/45">{label}</p>
    </div>
  );
}
