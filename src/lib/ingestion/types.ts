// ─────────────────────────────────────────────────────────────────────────────
// Ingestion domain model.
//
// These types are the contracts between the four logical services that make up
// the ingestion pipeline (Upload → Processing → Model → Viewer). They are
// deliberately transport-agnostic: today everything runs in the browser, but the
// same shapes serialize cleanly to the future NestJS API + PostgreSQL + S3.
// ─────────────────────────────────────────────────────────────────────────────

import type * as THREE from "three";

export type ImportFormat = "ifc" | "glb" | "gltf" | "obj" | "fbx" | "skp" | "stl";

export const ACCEPTED_EXTENSIONS: Record<string, ImportFormat> = {
  ifc: "ifc",
  glb: "glb",
  gltf: "gltf",
  obj: "obj",
  fbx: "fbx",
  skp: "skp",
  stl: "stl",
};

/** Formats we can parse fully in the browser today. */
export const BROWSER_NATIVE: ImportFormat[] = ["ifc", "glb", "gltf", "obj", "fbx", "stl"];

export type ElementCategory =
  | "Wall"
  | "Slab"
  | "Floor"
  | "Roof"
  | "Door"
  | "Window"
  | "Furniture"
  | "Staircase"
  | "Space"
  | "Structure"
  | "Other";

/** A single semantic property surfaced in the inspector / fed to Buildity AI. */
export interface PropertyEntry {
  name: string;
  value: string;
  group?: string;
}

/** Metadata for one selectable object (one IFC element, or one mesh node). */
export interface ObjectMetadata {
  /** Stable id within the model (IFC expressID as string, or node uuid). */
  id: string;
  name: string;
  category: ElementCategory;
  ifcType?: string;
  storeyId?: string;
  /** Axis-aligned bounds in model space (metres), used for colliders + zoom. */
  bbox: { min: [number, number, number]; max: [number, number, number] };
  properties: PropertyEntry[];
}

/** Node in the structured building tree (project → storey → space → element). */
export interface BuildingNode {
  id: string;
  name: string;
  kind: "project" | "site" | "building" | "storey" | "space" | "category" | "element";
  category?: ElementCategory;
  elevation?: number;
  children: BuildingNode[];
  /** Object ids represented by this leaf/branch (for isolate / highlight). */
  objectIds: string[];
}

export interface UnitInfo {
  /** Detected linear unit of the source file. */
  source: "metre" | "millimetre" | "centimetre" | "foot" | "inch" | "unknown";
  /** Scale factor applied to bring the model into metres. */
  toMetres: number;
  /** True when units were declared in the file vs. inferred from extents. */
  declared: boolean;
}

export interface ProcessingStats {
  objects: number;
  meshes: number;
  triangles: number;
  drawCalls: number;
  instancedGroups: number;
  instancedSaved: number;
  texturesResized: number;
  verticesWelded: number;
  colliders: number;
  triangleReduction: number; // 0..1 fraction removed by welding/instancing
  durationMs: number;
}

export interface NavData {
  /** A walkable spawn point for the first-person walkthrough. */
  spawn: [number, number, number];
  /** Sampled walkable floor cells (centre points), the "navigation mesh". */
  cells: [number, number, number][];
  cellSize: number;
  /** Per-storey floor elevation, used to clamp the walker to the right level. */
  floorLevels: number[];
}

export type ProcessingStage =
  | "queued"
  | "uploading"
  | "loading"
  | "normalizing"
  | "analyzing"
  | "navigation"
  | "optimizing"
  | "ready"
  | "failed";

export interface ProcessingProgress {
  stage: ProcessingStage;
  pct: number; // 0..100 overall
  message: string;
}

/** The fully processed model the Viewer Service consumes. */
export interface IngestedModel {
  id: string;
  name: string;
  format: ImportFormat;
  fileSize: number;
  createdAt: number;
  /** Live Three.js scene graph (browser only — not serialized). */
  root: THREE.Group;
  tree: BuildingNode;
  metadata: Map<string, ObjectMetadata>;
  units: UnitInfo;
  bbox: { min: [number, number, number]; max: [number, number, number]; size: [number, number, number] };
  nav: NavData;
  stats: ProcessingStats;
}

/** What the loaders return before processing. */
export interface LoadResult {
  root: THREE.Group;
  /** IFC supplies a real spatial tree + metadata; generic formats leave these empty. */
  tree?: BuildingNode;
  metadata?: Map<string, ObjectMetadata>;
  units?: UnitInfo;
}
