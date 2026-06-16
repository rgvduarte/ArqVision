"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { Icons } from "@/components/ui/Icon";
import { useExplore } from "@/lib/explore-store";
import type { BuildingNode, ElementCategory, IngestedModel } from "@/lib/ingestion/types";

const CAT_COLOR: Record<ElementCategory, string> = {
  Wall: "#9db0ff",
  Slab: "#b8a3ff",
  Floor: "#b8a3ff",
  Roof: "#ff9d5c",
  Door: "#3ddc97",
  Window: "#5cc8ff",
  Furniture: "#ffd166",
  Staircase: "#f78fb3",
  Space: "#7dd3c0",
  Structure: "#c0c4cc",
  Other: "#8a8f99",
};

export function ExploreOverlay({ model, onFullscreen }: { model: IngestedModel; onFullscreen: () => void }) {
  const mode = useExplore((s) => s.mode);
  return (
    <>
      <TopBar model={model} onFullscreen={onFullscreen} />
      <TreePanel model={model} />
      <Inspector model={model} />
      <StatsPanel model={model} />
      {mode === "walk" && <WalkHint />}
    </>
  );
}

/* ── top bar ── */

function TopBar({ model, onFullscreen }: { model: IngestedModel; onFullscreen: () => void }) {
  const mode = useExplore((s) => s.mode);
  const setMode = useExplore((s) => s.setMode);
  const requestSpawn = useExplore((s) => s.requestSpawn);
  const toggleStats = useExplore((s) => s.toggleStats);

  const enterWalk = () => {
    requestSpawn(model.nav.spawn);
    setMode("walk");
  };

  return (
    <div className="pointer-events-none absolute inset-x-0 top-0 z-20 flex items-start justify-between p-4">
      <div className="pointer-events-auto flex items-center gap-3 rounded-2xl glass px-3 py-2">
        <Link href="/dashboard" className="btn-icon h-9 w-9">
          <Icons.arrow size={18} className="rotate-180" />
        </Link>
        <div className="pr-1">
          <p className="text-sm font-semibold leading-tight">{model.name}</p>
          <p className="text-xs text-white/45">
            {model.format.toUpperCase()} · {model.units.source} · {model.stats.objects} objects
          </p>
        </div>
      </div>

      <div className="pointer-events-auto flex items-center gap-2">
        <div className="flex items-center gap-1 rounded-2xl glass p-1">
          <button data-active={mode === "orbit"} onClick={() => setMode("orbit")} className="btn-icon h-9 w-9" title="Orbit">
            <Icons.orbit size={18} />
          </button>
          <button data-active={mode === "walk"} onClick={enterWalk} className="btn-icon h-9 w-9" title="Walk through">
            <Icons.walk size={18} />
          </button>
        </div>
        <button onClick={toggleStats} className="btn-icon" title="Processing report">
          <Icons.chart size={18} />
        </button>
        <button onClick={onFullscreen} className="btn-icon" title="Fullscreen">
          <Icons.fullscreen size={18} />
        </button>
      </div>
    </div>
  );
}

/* ── building tree ── */

function TreePanel({ model }: { model: IngestedModel }) {
  const setIsolate = useExplore((s) => s.setIsolate);
  const select = useExplore((s) => s.select);
  const frame = useExplore((s) => s.frame);

  const whole = useMemo(() => boundsOf(model, model.tree.objectIds), [model]);

  const showAll = () => {
    setIsolate(null);
    select(null);
    frame(whole.center, whole.radius);
  };

  return (
    <div className="absolute bottom-4 left-4 top-20 z-20 flex w-72 flex-col rounded-2xl glass-strong">
      <div className="flex items-center justify-between px-4 pb-2 pt-3">
        <p className="label flex items-center gap-1.5">
          <Icons.building size={13} /> Building tree
        </p>
        <button onClick={showAll} className="text-xs text-accent-soft hover:text-white">
          Show all
        </button>
      </div>
      <div className="min-h-0 flex-1 overflow-y-auto px-2 pb-3">
        {model.tree.children.length === 0 ? (
          <p className="px-2 py-4 text-sm text-white/40">No structure detected.</p>
        ) : (
          model.tree.children.map((n) => <TreeRow key={n.id} node={n} model={model} depth={0} />)
        )}
      </div>
    </div>
  );
}

function TreeRow({ node, model, depth }: { node: BuildingNode; model: IngestedModel; depth: number }) {
  const [open, setOpen] = useState(node.kind === "storey");
  const selectedId = useExplore((s) => s.selectedId);
  const select = useExplore((s) => s.select);
  const setIsolate = useExplore((s) => s.setIsolate);
  const frame = useExplore((s) => s.frame);

  const isLeaf = node.kind === "element";
  const selected = selectedId === node.id;

  const onLabel = () => {
    const b = boundsOf(model, node.objectIds);
    if (isLeaf) {
      select(node.id);
    } else {
      setIsolate(node.objectIds);
      select(null);
    }
    frame(b.center, b.radius);
  };

  return (
    <div>
      <div
        className={`group flex items-center gap-1 rounded-lg px-1.5 py-1.5 text-sm transition-colors ${
          selected ? "bg-accent/20 text-white" : "text-white/70 hover:bg-white/5"
        }`}
        style={{ paddingLeft: depth * 12 + 6 }}
      >
        {node.children.length > 0 ? (
          <button onClick={() => setOpen((o) => !o)} className="grid h-5 w-5 place-items-center text-white/40 hover:text-white">
            <Icons.arrow size={13} className={`transition-transform ${open ? "rotate-90" : ""}`} />
          </button>
        ) : (
          <span className="inline-block h-5 w-5" />
        )}
        {node.category ? (
          <span className="h-2 w-2 shrink-0 rounded-full" style={{ background: CAT_COLOR[node.category] }} />
        ) : (
          <Icons.layers size={13} className="shrink-0 text-white/40" />
        )}
        <button onClick={onLabel} className="min-w-0 flex-1 truncate text-left">
          {node.name}
        </button>
        {node.children.length > 0 && <span className="text-[0.65rem] text-white/30">{node.children.length}</span>}
      </div>
      {open && node.children.map((c) => <TreeRow key={c.id} node={c} model={model} depth={depth + 1} />)}
    </div>
  );
}

/* ── inspector ── */

function Inspector({ model }: { model: IngestedModel }) {
  const selectedId = useExplore((s) => s.selectedId);
  const select = useExplore((s) => s.select);
  const md = selectedId ? model.metadata.get(selectedId) : undefined;
  if (!md) return null;

  const groups = new Map<string, typeof md.properties>();
  for (const p of md.properties) {
    const g = p.group ?? "Properties";
    (groups.get(g) ?? groups.set(g, []).get(g)!).push(p);
  }

  return (
    <div className="absolute right-4 top-20 z-30 max-h-[calc(100vh-7rem)] w-80 overflow-y-auto rounded-2xl glass-strong p-4 animate-fade-up">
      <div className="flex items-start justify-between">
        <div className="min-w-0">
          <span className="chip" style={{ color: CAT_COLOR[md.category] }}>
            {md.ifcType ?? md.category}
          </span>
          <h3 className="mt-2 break-words font-semibold leading-tight">{md.name}</h3>
        </div>
        <button onClick={() => select(null)} className="btn-icon h-8 w-8 shrink-0">
          <Icons.close size={16} />
        </button>
      </div>
      {[...groups.entries()].map(([group, props]) => (
        <div key={group} className="mt-4">
          <p className="label">{group}</p>
          <dl className="mt-1.5 space-y-1.5">
            {props.map((p, i) => (
              <div key={i} className="flex items-baseline justify-between gap-3 border-b border-white/5 pb-1.5 text-sm">
                <dt className="shrink-0 text-white/45">{p.name}</dt>
                <dd className="break-all text-right font-medium text-white/85">{p.value}</dd>
              </div>
            ))}
          </dl>
        </div>
      ))}
      <p className="mt-3 flex items-center gap-1.5 text-xs text-white/40">
        <Icons.sparkles size={13} className="text-accent-soft" /> BIM data ready for Buildity AI
      </p>
    </div>
  );
}

/* ── processing stats ── */

function StatsPanel({ model }: { model: IngestedModel }) {
  const show = useExplore((s) => s.showStats);
  const toggle = useExplore((s) => s.toggleStats);
  if (!show) return null;
  const s = model.stats;
  const rows: [string, string][] = [
    ["Objects", s.objects.toLocaleString()],
    ["Meshes", s.meshes.toLocaleString()],
    ["Triangles", s.triangles.toLocaleString()],
    ["Draw calls", s.drawCalls.toLocaleString()],
    ["Vertices welded", s.verticesWelded.toLocaleString()],
    ["Instanced groups", `${s.instancedGroups} (−${s.instancedSaved} draws)`],
    ["Textures resized", String(s.texturesResized)],
    ["Colliders", s.colliders.toLocaleString()],
    ["Nav cells", model.nav.cells.length.toLocaleString()],
    ["Floor levels", String(model.nav.floorLevels.length)],
    ["Triangle reduction", `${(s.triangleReduction * 100).toFixed(1)}%`],
    ["Processing time", `${(s.durationMs / 1000).toFixed(2)} s`],
  ];
  return (
    <div className="absolute bottom-4 right-4 z-30 w-72 rounded-2xl glass-strong p-4 animate-fade-up">
      <div className="flex items-center justify-between">
        <p className="label flex items-center gap-1.5">
          <Icons.chart size={13} /> Processing report
        </p>
        <button onClick={toggle} className="btn-icon h-7 w-7">
          <Icons.close size={14} />
        </button>
      </div>
      <dl className="mt-3 space-y-1.5">
        {rows.map(([k, v]) => (
          <div key={k} className="flex justify-between text-sm">
            <dt className="text-white/45">{k}</dt>
            <dd className="font-mono text-white/85">{v}</dd>
          </div>
        ))}
      </dl>
    </div>
  );
}

/* ── walk hint ── */

function WalkHint() {
  const setMode = useExplore((s) => s.setMode);
  return (
    <div className="pointer-events-none absolute inset-x-0 bottom-6 z-20 flex justify-center">
      <div className="pointer-events-auto flex items-center gap-3 rounded-full glass px-4 py-2 text-sm text-white/70">
        <span className="font-mono text-xs">WASD</span> move
        <span className="font-mono text-xs">Mouse</span> look
        <span className="font-mono text-xs">Shift</span> run · click to capture
        <button onClick={() => setMode("orbit")} className="ml-1 text-accent-soft hover:text-white">
          Exit
        </button>
      </div>
    </div>
  );
}

/* ── helpers ── */

function boundsOf(model: IngestedModel, ids: string[]): { center: [number, number, number]; radius: number } {
  let minX = Infinity, minY = Infinity, minZ = Infinity, maxX = -Infinity, maxY = -Infinity, maxZ = -Infinity;
  let found = false;
  for (const id of ids) {
    const md = model.metadata.get(id);
    if (!md) continue;
    found = true;
    minX = Math.min(minX, md.bbox.min[0]); minY = Math.min(minY, md.bbox.min[1]); minZ = Math.min(minZ, md.bbox.min[2]);
    maxX = Math.max(maxX, md.bbox.max[0]); maxY = Math.max(maxY, md.bbox.max[1]); maxZ = Math.max(maxZ, md.bbox.max[2]);
  }
  if (!found) {
    return { center: [(model.bbox.min[0] + model.bbox.max[0]) / 2, (model.bbox.min[1] + model.bbox.max[1]) / 2, (model.bbox.min[2] + model.bbox.max[2]) / 2], radius: Math.max(...model.bbox.size) / 2 };
  }
  return {
    center: [(minX + maxX) / 2, (minY + maxY) / 2, (minZ + maxZ) / 2],
    radius: Math.max(maxX - minX, maxY - minY, maxZ - minZ) / 2 || 1,
  };
}
