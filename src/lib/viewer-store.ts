"use client";

import { create } from "zustand";
import type { LightingPreset } from "./types";

export type NavMode = "orbit" | "walk";
export type Tool = "none" | "measure" | "section";

interface MeasurePoint {
  point: [number, number, number];
}

interface ViewerState {
  // Navigation
  navMode: NavMode;
  setNavMode: (m: NavMode) => void;

  activeFloor: string | null;
  setActiveFloor: (id: string | null) => void;

  /** Camera fly-to request consumed by the rig; null when idle. */
  flyTarget: [number, number, number] | null;
  flyTo: (t: [number, number, number]) => void;
  clearFly: () => void;

  // Environment
  lighting: LightingPreset;
  setLighting: (l: LightingPreset) => void;

  staging: string;
  setStaging: (id: string) => void;

  /** Material slot id -> chosen option id. */
  materials: Record<string, string>;
  setMaterial: (slot: string, option: string) => void;

  // Tools
  tool: Tool;
  setTool: (t: Tool) => void;

  measurePoints: MeasurePoint[];
  addMeasurePoint: (p: [number, number, number]) => void;
  clearMeasure: () => void;

  sectionEnabled: boolean;
  sectionHeight: number;
  setSectionHeight: (h: number) => void;

  // Inspector
  selectedObjectId: string | null;
  selectObject: (id: string | null) => void;

  // Modes
  realEstateMode: boolean;
  toggleRealEstate: () => void;

  reset: () => void;
}

export const useViewer = create<ViewerState>((set) => ({
  navMode: "orbit",
  setNavMode: (m) => set({ navMode: m }),

  activeFloor: null,
  setActiveFloor: (id) => set({ activeFloor: id }),

  flyTarget: null,
  flyTo: (t) => set({ flyTarget: t }),
  clearFly: () => set({ flyTarget: null }),

  lighting: "afternoon",
  setLighting: (l) => set({ lighting: l }),

  staging: "modern",
  setStaging: (id) => set({ staging: id }),

  materials: { flooring: "wood", walls: "white", kitchen: "marble" },
  setMaterial: (slot, option) =>
    set((s) => ({ materials: { ...s.materials, [slot]: option } })),

  tool: "none",
  setTool: (t) =>
    set((s) => ({
      tool: t,
      // The cut-plane is only live while the section tool is selected.
      sectionEnabled: t === "section",
      measurePoints: t === "measure" ? s.measurePoints : [],
    })),

  measurePoints: [],
  addMeasurePoint: (p) =>
    set((s) => ({
      measurePoints:
        s.measurePoints.length >= 2 ? [{ point: p }] : [...s.measurePoints, { point: p }],
    })),
  clearMeasure: () => set({ measurePoints: [] }),

  sectionEnabled: false,
  sectionHeight: 2.4,
  setSectionHeight: (h) => set({ sectionHeight: h, sectionEnabled: true }),

  selectedObjectId: null,
  selectObject: (id) => set({ selectedObjectId: id }),

  realEstateMode: false,
  toggleRealEstate: () => set((s) => ({ realEstateMode: !s.realEstateMode })),

  reset: () =>
    set({
      navMode: "orbit",
      activeFloor: null,
      flyTarget: null,
      tool: "none",
      measurePoints: [],
      sectionEnabled: false,
      selectedObjectId: null,
      realEstateMode: false,
    }),
}));
