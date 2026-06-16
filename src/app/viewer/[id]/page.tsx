"use client";

import { useEffect, useRef } from "react";
import { useParams } from "next/navigation";
import Link from "next/link";
import dynamic from "next/dynamic";
import { ViewerOverlay } from "@/components/viewer/ViewerOverlay";
import { Icons } from "@/components/ui/Icon";
import { getProject } from "@/lib/mock-data";
import { useViewer } from "@/lib/viewer-store";

// Three.js needs the browser — load the canvas client-side only.
const Scene = dynamic(() => import("@/components/viewer/Scene").then((m) => m.Scene), {
  ssr: false,
  loading: () => <SceneLoader />,
});

export default function ViewerPage() {
  const params = useParams();
  const id = String(params.id);
  const project = getProject(id);
  const reset = useViewer((s) => s.reset);
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    reset();
  }, [id, reset]);

  function toggleFullscreen() {
    const el = containerRef.current;
    if (!el) return;
    if (document.fullscreenElement) document.exitFullscreen();
    else el.requestFullscreen?.();
  }

  if (!project) {
    return (
      <div className="grid min-h-screen place-items-center">
        <div className="text-center">
          <p className="text-lg font-semibold">Project not found</p>
          <Link href="/dashboard" className="btn-ghost mt-4">Back to projects</Link>
        </div>
      </div>
    );
  }

  return (
    <div ref={containerRef} className="relative h-screen w-screen overflow-hidden bg-ink-950">
      <Scene />
      <ViewerOverlay project={project} onFullscreen={toggleFullscreen} />
    </div>
  );
}

function SceneLoader() {
  return (
    <div className="absolute inset-0 grid place-items-center bg-ink-950">
      <div className="flex flex-col items-center gap-4">
        <Icons.cube size={40} className="animate-float text-accent-soft" />
        <p className="text-sm text-white/50">Preparing immersive scene…</p>
      </div>
    </div>
  );
}
