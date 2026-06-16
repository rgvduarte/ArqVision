"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { Icons } from "@/components/ui/Icon";
import { ACCEPTED_EXTENSIONS, type ProcessingProgress, type ProcessingStage } from "@/lib/ingestion/types";

const STAGES: { stage: ProcessingStage; label: string }[] = [
  { stage: "uploading", label: "Securing upload" },
  { stage: "loading", label: "Parsing geometry" },
  { stage: "normalizing", label: "Detecting units & centering" },
  { stage: "analyzing", label: "Identifying floors, rooms & elements" },
  { stage: "navigation", label: "Generating navigation mesh" },
  { stage: "optimizing", label: "Optimizing for the browser" },
  { stage: "ready", label: "Ready to explore" },
];

const ACCEPT = Object.keys(ACCEPTED_EXTENSIONS).map((e) => `.${e}`).join(",");

export function UploadModal({ open, onClose }: { open: boolean; onClose: () => void }) {
  const router = useRouter();
  const [fileName, setFileName] = useState<string | null>(null);
  const [progress, setProgress] = useState<ProcessingProgress | null>(null);
  const [error, setError] = useState<{ title: string; detail: string } | null>(null);
  const [dragging, setDragging] = useState(false);
  const busy = useRef(false);

  useEffect(() => {
    if (!open) {
      setFileName(null);
      setProgress(null);
      setError(null);
      busy.current = false;
    }
  }, [open]);

  async function start(file: File) {
    if (busy.current) return;
    busy.current = true;
    setFileName(file.name);
    setError(null);
    setProgress({ stage: "uploading", pct: 2, message: "Starting" });

    try {
      // Heavy parsers (web-ifc WASM, three loaders) load only when needed.
      const [{ processModel, ConversionRequiredError }, { ModelService }] = await Promise.all([
        import("@/lib/ingestion/processing/pipeline"),
        import("@/lib/ingestion/model-service"),
      ]);
      try {
        const model = await processModel(file, (p) => setProgress(p));
        ModelService.save(model);
        await new Promise((r) => setTimeout(r, 400));
        router.push(`/explore/${model.id}`);
      } catch (e) {
        if (e instanceof ConversionRequiredError) {
          setError({ title: "Server-side conversion required", detail: e.message });
        } else {
          setError({ title: "Couldn’t process this file", detail: e instanceof Error ? e.message : String(e) });
        }
        setProgress(null);
        busy.current = false;
      }
    } catch (e) {
      setError({ title: "Something went wrong", detail: e instanceof Error ? e.message : String(e) });
      setProgress(null);
      busy.current = false;
    }
  }

  function onDrop(e: React.DragEvent) {
    e.preventDefault();
    setDragging(false);
    const f = e.dataTransfer.files?.[0];
    if (f) start(f);
  }

  async function useSample() {
    try {
      const res = await fetch("/samples/example.ifc");
      const blob = await res.blob();
      start(new File([blob], "Sample Residence.ifc", { type: "application/octet-stream" }));
    } catch (e) {
      setError({ title: "Couldn’t load the sample", detail: e instanceof Error ? e.message : String(e) });
    }
  }

  if (!open) return null;
  const processing = !!progress;
  const currentIndex = progress ? STAGES.findIndex((s) => s.stage === progress.stage) : -1;

  return (
    <div className="fixed inset-0 z-[60] grid place-items-center p-4">
      <div className="absolute inset-0 bg-ink-950/70 backdrop-blur-sm" onClick={processing ? undefined : onClose} />
      <div className="glass-strong relative w-full max-w-lg rounded-3xl p-7 animate-fade-up">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-semibold">{processing ? "Processing your model" : "Import a model"}</h2>
          {!processing && (
            <button onClick={onClose} className="btn-icon h-9 w-9">
              <Icons.close size={18} />
            </button>
          )}
        </div>

        {!processing ? (
          <>
            {error && (
              <div className="mt-4 rounded-xl border border-signal-amber/30 bg-signal-amber/10 p-3.5">
                <p className="text-sm font-medium text-signal-amber">{error.title}</p>
                <p className="mt-1 text-xs leading-relaxed text-white/60">{error.detail}</p>
              </div>
            )}
            <label
              onDragOver={(e) => {
                e.preventDefault();
                setDragging(true);
              }}
              onDragLeave={() => setDragging(false)}
              onDrop={onDrop}
              className={`mt-4 flex cursor-pointer flex-col items-center justify-center rounded-2xl border-2 border-dashed px-6 py-12 text-center transition-colors ${
                dragging ? "border-accent bg-accent/5" : "border-white/15 hover:border-white/30"
              }`}
            >
              <span className="grid h-14 w-14 place-items-center rounded-2xl bg-accent/15 text-accent-soft">
                <Icons.upload size={26} />
              </span>
              <p className="mt-4 font-medium">Drag &amp; drop your model</p>
              <p className="mt-1 text-sm text-white/45">or click to browse — parsed right here in your browser</p>
              <input
                type="file"
                accept={ACCEPT}
                className="hidden"
                onChange={(e) => {
                  const f = e.target.files?.[0];
                  if (f) start(f);
                }}
              />
            </label>
            <div className="mt-4 flex flex-wrap justify-center gap-1.5">
              {Object.keys(ACCEPTED_EXTENSIONS).map((f) => (
                <span key={f} className="rounded-md bg-white/5 px-2 py-0.5 font-mono text-[0.65rem] uppercase text-white/40">
                  {f}
                </span>
              ))}
            </div>
            <p className="mt-3 text-center text-xs text-white/35">
              IFC keeps full BIM data. SketchUp (.skp) is converted server-side — export to IFC/GLB for an instant walkthrough.
            </p>
            <button onClick={useSample} className="btn-ghost mt-3 w-full">
              <Icons.sparkles size={16} /> Try a sample IFC model
            </button>
          </>
        ) : (
          <div className="mt-6">
            <div className="flex items-center gap-3 rounded-xl bg-white/5 px-3.5 py-3">
              <Icons.cube size={20} className="text-accent-soft" />
              <span className="truncate text-sm text-white/80">{fileName}</span>
            </div>

            <div className="mt-4 h-1.5 overflow-hidden rounded-full bg-white/10">
              <div className="h-full rounded-full bg-gradient-to-r from-accent-deep to-accent transition-all duration-300" style={{ width: `${progress!.pct}%` }} />
            </div>

            <ol className="mt-5 space-y-3">
              {STAGES.map((s, i) => {
                const done = i < currentIndex || progress!.stage === "ready";
                const active = i === currentIndex && progress!.stage !== "ready";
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
                      {active && <p className="text-xs text-white/45">{progress!.message}</p>}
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
