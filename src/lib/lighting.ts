import type { LightingPreset } from "./types";

export interface LightingConfig {
  label: string;
  background: string;
  fog: string;
  ambient: { color: string; intensity: number };
  hemi: { sky: string; ground: string; intensity: number };
  sun: { color: string; intensity: number; position: [number, number, number] };
}

export const LIGHTING: Record<LightingPreset, LightingConfig> = {
  morning: {
    label: "Morning",
    background: "#cdd9e6",
    fog: "#cdd9e6",
    ambient: { color: "#dfeaf5", intensity: 0.7 },
    hemi: { sky: "#dbe7f5", ground: "#6f7787", intensity: 0.8 },
    sun: { color: "#fff3df", intensity: 2.2, position: [18, 14, 12] },
  },
  afternoon: {
    label: "Afternoon",
    background: "#aac2dd",
    fog: "#b8cce0",
    ambient: { color: "#eef3fb", intensity: 0.85 },
    hemi: { sky: "#cfe0f2", ground: "#777", intensity: 0.9 },
    sun: { color: "#ffffff", intensity: 3.0, position: [10, 22, 8] },
  },
  sunset: {
    label: "Sunset",
    background: "#e8b27a",
    fog: "#d98c5f",
    ambient: { color: "#ffd9b0", intensity: 0.65 },
    hemi: { sky: "#ffc58f", ground: "#4a3a38", intensity: 0.7 },
    sun: { color: "#ff9d5c", intensity: 2.6, position: [-20, 6, -6] },
  },
  night: {
    label: "Night",
    background: "#0a0e1a",
    fog: "#0a0e1a",
    ambient: { color: "#2a3550", intensity: 0.4 },
    hemi: { sky: "#26324d", ground: "#05070d", intensity: 0.5 },
    sun: { color: "#9db8ff", intensity: 0.8, position: [-12, 16, -10] },
  },
};
