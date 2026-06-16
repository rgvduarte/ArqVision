"use client";

import { useState } from "react";
import { ProjectCard } from "@/components/app/ProjectCard";
import { UploadModal } from "@/components/app/UploadModal";
import { Icons } from "@/components/ui/Icon";
import { PROJECTS } from "@/lib/mock-data";

const stats = [
  { label: "Projects", value: "28" },
  { label: "Total views", value: "12.4k" },
  { label: "VR sessions", value: "486" },
  { label: "Storage", value: "56 GB" },
];

export default function DashboardPage() {
  const [uploadOpen, setUploadOpen] = useState(false);

  return (
    <div className="px-5 py-6 sm:px-8 sm:py-8">
      <header className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="label">Studio</p>
          <h1 className="mt-1 text-2xl font-semibold tracking-tight sm:text-3xl">Projects</h1>
          <p className="mt-1 text-sm text-white/45">Upload a model and explore it in minutes.</p>
        </div>
        <button onClick={() => setUploadOpen(true)} className="btn-primary px-5 py-2.5">
          <Icons.upload size={18} /> New project
        </button>
      </header>

      <div className="mt-7 grid grid-cols-2 gap-3 sm:grid-cols-4">
        {stats.map((s) => (
          <div key={s.label} className="glass rounded-2xl px-5 py-4">
            <p className="text-2xl font-semibold tracking-tight">{s.value}</p>
            <p className="mt-0.5 text-xs text-white/45">{s.label}</p>
          </div>
        ))}
      </div>

      <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
        <button
          onClick={() => setUploadOpen(true)}
          className="group flex min-h-[14rem] flex-col items-center justify-center gap-3 rounded-2xl border-2 border-dashed border-white/15 text-white/50 transition-colors hover:border-accent/60 hover:text-white"
        >
          <span className="grid h-12 w-12 place-items-center rounded-2xl bg-white/5 transition-transform group-hover:scale-110">
            <Icons.upload size={22} />
          </span>
          <span className="text-sm font-medium">Upload a model</span>
        </button>
        {PROJECTS.map((p) => (
          <ProjectCard key={p.id} project={p} />
        ))}
      </div>

      <UploadModal open={uploadOpen} onClose={() => setUploadOpen(false)} />
    </div>
  );
}
