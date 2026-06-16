"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { Icons } from "@/components/ui/Icon";
import { SUPPORTED_FORMATS, type ProcessingStep } from "@/lib/types";

const PIPELINE: ProcessingStep[] = [
  { stage: "uploading", label: "Uploading model", detail: "Streaming to secure cloud storage (signed URL)" },
  { stage: "parsing", label: "Parsing geometry", detail: "Reading IFC schema, meshes and BIM parameters" },
  { stage: "detecting", label: "Detecting elements", detail: "Classifying walls, slabs, doors, windows & rooms" },
  { stage: "optimizing", label: "Optimizing for web & VR", detail: "Polygon reduction, LODs, instancing, texture compression" },
  { stage: "baking", label: "Preparing experience", detail: "Building room hierarchy and immersive scene" },
  { stage: "ready", label: "Ready to explore", detail: "Your immersive walkthrough is live" },
];

export function UploadModal({ open, onClose }: { open: boolean; onClose: () => void }) {
  const router = useRouter();
  const [fileName, setFileName] = useState<string | null>(null);
  const [stepIndex, setStepIndex] = useState(-1);
  const [dragging, setDragging] = useState(false);
  const timers = useRef<ReturnType<typeof setTimeout>[]>([]);

  useEffect(() => {
    if (!open) {
      setFileName(null);
      setStepIndex(-1);
      timers.current.forEach(clearTimeout);
      timers.current = [];
    }
    return () => timers.current.forEach(clearTimeout);
  }, [open]);

  function start(name: string) {
    setFileName(name);
    setStepIndex(0);
    // Simulate the real background pipeline with staggered stage transitions.
    PIPELINE.forEach((_, i) => {
      if (i === 0) return;
      timers.current.push(setTimeout(() => setStepIndex(i), i * 1100));
    });
    timers.current.push(
      setTimeout(() => router.push("/viewer/villa-aurora"), PIPELINE.length * 1100 + 700),
    );
  }

  function onDrop(e: React.DragEvent) {
    e.preventDefault();
    setDragging(false);
    const f = e.dataTransfer.files?.[0];
    start(f?.name ?? "model.ifc");
  }

  if (!open) return null;
  const processing = stepIndex >= 0;

  return (
    <div className="fixed inset-0 z-[60] grid place-items-center p-4">
      <div className="absolute inset-0 bg-ink-950/70 backdrop-blur-sm" onClick={processing ? undefined : onClose} />
      <div className="glass-strong relative w-full max-w-lg rounded-3xl p-7 animate-fade-up">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-semibold">{processing ? "Processing your model" : "New project"}</h2>
          {!processing && (
            <button onClick={onClose} className="btn-icon h-9 w-9">
              <Icons.close size={18} />
            </button>
          )}
        </div>

        {!processing ? (
          <>
            <label
              onDragOver={(e) => {
                e.preventDefault();
                setDragging(true);
              }}
              onDragLeave={() => setDragging(false)}
              onDrop={onDrop}
              className={`mt-5 flex cursor-pointer flex-col items-center justify-center rounded-2xl border-2 border-dashed px-6 py-12 text-center transition-colors ${
                dragging ? "border-accent bg-accent/5" : "border-white/15 hover:border-white/30"
              }`}
            >
              <span className="grid h-14 w-14 place-items-center rounded-2xl bg-accent/15 text-accent-soft">
                <Icons.upload size={26} />
              </span>
              <p className="mt-4 font-medium">Drag & drop your model</p>
              <p className="mt-1 text-sm text-white/45">or click to browse — up to 2&nbsp;GB</p>
              <input
                type="file"
                className="hidden"
                onChange={(e) => start(e.target.files?.[0]?.name ?? "model.ifc")}
              />
            </label>
            <div className="mt-4 flex flex-wrap justify-center gap-1.5">
              {SUPPORTED_FORMATS.map((f) => (
                <span key={f} className="rounded-md bg-white/5 px-2 py-0.5 font-mono text-[0.65rem] text-white/40">
                  {f}
                </span>
              ))}
            </div>
          </>
        ) : (
          <div className="mt-6">
            <div className="flex items-center gap-3 rounded-xl bg-white/5 px-3.5 py-3">
              <Icons.cube size={20} className="text-accent-soft" />
              <span className="truncate text-sm text-white/80">{fileName}</span>
            </div>
            <ol className="mt-5 space-y-3">
              {PIPELINE.map((s, i) => {
                const done = i < stepIndex;
                const active = i === stepIndex;
                return (
                  <li key={s.stage} className="flex items-start gap-3">
                    <span
                      className={`mt-0.5 grid h-6 w-6 shrink-0 place-items-center rounded-full border text-xs transition-colors ${
                        done
                          ? "border-signal-green bg-signal-green/20 text-signal-green"
                          : active
                            ? "border-accent text-accent-soft"
                            : "border-white/15 text-white/30"
                      }`}
                    >
                      {done ? <Icons.check size={14} /> : active ? <Spinner /> : i + 1}
                    </span>
                    <div className="min-w-0">
                      <p className={`text-sm ${active || done ? "text-white" : "text-white/40"}`}>{s.label}</p>
                      {active && <p className="text-xs text-white/45">{s.detail}</p>}
                    </div>
                  </li>
                );
              })}
            </ol>
          </div>
        )}
      </div>
    </div>
  );
}

function Spinner() {
  return (
    <svg className="h-3.5 w-3.5 animate-spin" viewBox="0 0 24 24" fill="none">
      <circle cx="12" cy="12" r="9" stroke="currentColor" strokeWidth="3" opacity="0.25" />
      <path d="M21 12a9 9 0 0 0-9-9" stroke="currentColor" strokeWidth="3" strokeLinecap="round" />
    </svg>
  );
}
