import Link from "next/link";
import { Icons } from "@/components/ui/Icon";
import type { Project } from "@/lib/types";

const statusMeta: Record<string, { label: string; cls: string }> = {
  ready: { label: "Ready", cls: "text-signal-green border-signal-green/30 bg-signal-green/10" },
  optimizing: { label: "Processing", cls: "text-signal-amber border-signal-amber/30 bg-signal-amber/10" },
  failed: { label: "Failed", cls: "text-signal-red border-signal-red/30 bg-signal-red/10" },
};

export function ProjectCard({ project }: { project: Project }) {
  const meta = statusMeta[project.status] ?? statusMeta.optimizing;
  const ready = project.status === "ready";
  const hue = project.thumbnailHue;

  const card = (
    <div className="group glass overflow-hidden rounded-2xl transition-all hover:bg-white/[0.06] hover:shadow-glass">
      <div
        className="relative aspect-[16/10] overflow-hidden"
        style={{
          background: `linear-gradient(135deg, hsl(${hue} 55% 22%), hsl(${hue + 30} 45% 12%))`,
        }}
      >
        <div className="absolute inset-0 grid-bg opacity-30" />
        <svg viewBox="0 0 320 200" className="absolute inset-0 h-full w-full opacity-80">
          <g stroke={`hsl(${hue} 80% 75%)`} strokeWidth="1.2" fill="none" opacity="0.7">
            <path d="M160 40 250 90 250 150 160 200 70 150 70 90Z" />
            <path d="M160 40 160 120M160 120 70 150M160 120 250 150" opacity="0.5" />
          </g>
        </svg>
        <span className={`absolute right-3 top-3 rounded-full border px-2.5 py-1 text-[0.7rem] font-medium ${meta.cls}`}>
          {meta.label}
        </span>
        {ready && (
          <span className="absolute bottom-3 left-3 inline-flex items-center gap-1.5 rounded-full bg-ink-950/60 px-2.5 py-1 text-xs text-white/80 backdrop-blur">
            <Icons.cube size={13} /> Open viewer
          </span>
        )}
      </div>
      <div className="p-4">
        <div className="flex items-center justify-between gap-2">
          <h3 className="truncate font-semibold">{project.name}</h3>
          <span className="font-mono text-[0.7rem] text-white/40">{project.fileFormat}</span>
        </div>
        <p className="mt-0.5 truncate text-sm text-white/45">{project.client}</p>
        <div className="mt-3 flex items-center justify-between text-xs text-white/40">
          <span>{project.type}</span>
          <span>{project.updatedAt}</span>
        </div>
      </div>
    </div>
  );

  return ready ? <Link href={`/viewer/${project.id}`}>{card}</Link> : <div className="cursor-default">{card}</div>;
}
