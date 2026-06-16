"use client";

import { useEffect, useRef, useState } from "react";
import { useParams } from "next/navigation";
import Link from "next/link";
import dynamic from "next/dynamic";
import { ExploreOverlay } from "@/components/explore/ExploreOverlay";
import { Icons } from "@/components/ui/Icon";
import { ModelService } from "@/lib/ingestion/model-service";
import { useExplore } from "@/lib/explore-store";
import type { IngestedModel } from "@/lib/ingestion/types";

const RealScene = dynamic(() => import("@/components/explore/RealScene").then((m) => m.RealScene), {
  ssr: false,
  loading: () => <Loader />,
});

export default function ExplorePage() {
  const params = useParams();
  const modelId = String(params.modelId);
  const reset = useExplore((s) => s.reset);
  const [model, setModel] = useState<IngestedModel | undefined>();
  const [resolved, setResolved] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    reset();
    setModel(ModelService.get(modelId));
    setResolved(true);
  }, [modelId, reset]);

  function toggleFullscreen() {
    const el = containerRef.current;
    if (!el) return;
    if (document.fullscreenElement) document.exitFullscreen();
    else el.requestFullscreen?.();
  }

  if (resolved && !model) {
    return (
      <div className="grid min-h-screen place-items-center px-6 text-center">
        <div>
          <Icons.cube size={40} className="mx-auto text-white/30" />
          <h1 className="mt-4 text-lg font-semibold">This model isn’t loaded in this session</h1>
          <p className="mx-auto mt-2 max-w-md text-sm text-white/45">
            Processed models live in memory for the active session. Upload your file again to explore it.
          </p>
          <Link href="/dashboard" className="btn-primary mt-6">
            <Icons.upload size={18} /> Go to upload
          </Link>
        </div>
      </div>
    );
  }

  if (!model) return <Loader />;

  return (
    <div ref={containerRef} className="relative h-screen w-screen overflow-hidden bg-ink-950">
      <RealScene model={model} />
      <ExploreOverlay model={model} onFullscreen={toggleFullscreen} />
    </div>
  );
}

function Loader() {
  return (
    <div className="absolute inset-0 grid place-items-center bg-ink-950">
      <div className="flex flex-col items-center gap-4">
        <Icons.cube size={40} className="animate-float text-accent-soft" />
        <p className="text-sm text-white/50">Loading model…</p>
      </div>
    </div>
  );
}
