"use client";

import { create } from "zustand";

export type ExploreMode = "orbit" | "walk";

interface ExploreState {
  mode: ExploreMode;
  setMode: (m: ExploreMode) => void;

  selectedId: string | null;
  select: (id: string | null) => void;

  /** Storey/branch isolation: only these object ids are visible (null = all). */
  isolate: string[] | null;
  setIsolate: (ids: string[] | null) => void;

  /** Camera framing request consumed by the orbit rig. */
  frameTarget: { center: [number, number, number]; radius: number } | null;
  frame: (center: [number, number, number], radius: number) => void;
  clearFrame: () => void;

  /** Walk-mode spawn request consumed by the walkthrough controller. */
  walkSpawn: [number, number, number] | null;
  requestSpawn: (p: [number, number, number]) => void;
  clearSpawn: () => void;

  showStats: boolean;
  toggleStats: () => void;

  reset: () => void;
}

export const useExplore = create<ExploreState>((set) => ({
  mode: "orbit",
  setMode: (m) => set({ mode: m }),

  selectedId: null,
  select: (id) => set({ selectedId: id }),

  isolate: null,
  setIsolate: (ids) => set({ isolate: ids }),

  frameTarget: null,
  frame: (center, radius) => set({ frameTarget: { center, radius } }),
  clearFrame: () => set({ frameTarget: null }),

  walkSpawn: null,
  requestSpawn: (p) => set({ walkSpawn: p }),
  clearSpawn: () => set({ walkSpawn: null }),

  showStats: false,
  toggleStats: () => set((s) => ({ showStats: !s.showStats })),

  reset: () =>
    set({ mode: "orbit", selectedId: null, isolate: null, frameTarget: null, walkSpawn: null, showStats: false }),
}));
