// Core domain model for ArqVision Cloud.
// These types mirror what the NestJS API + PostgreSQL schema will persist, and
// what the AI processing engine produces from an uploaded BIM/3D model.

export type SupportedFormat =
  | "IFC"
  | "RVT"
  | "SKP"
  | "DWG"
  | "DXF"
  | "FBX"
  | "OBJ"
  | "STL"
  | "STEP"
  | "GLB"
  | "GLTF";

export const SUPPORTED_FORMATS: SupportedFormat[] = [
  "IFC", "RVT", "SKP", "DWG", "DXF", "FBX", "OBJ", "STL", "STEP", "GLB", "GLTF",
];

export type ProcessingStage =
  | "uploading"
  | "parsing"
  | "detecting"
  | "optimizing"
  | "baking"
  | "ready"
  | "failed";

export interface ProcessingStep {
  stage: ProcessingStage;
  label: string;
  detail: string;
}

/** Semantic categories the AI engine detects from BIM geometry. */
export type BimCategory =
  | "Wall"
  | "Slab"
  | "Floor"
  | "Roof"
  | "Door"
  | "Window"
  | "Furniture"
  | "Staircase"
  | "Structure";

export interface BimObject {
  id: string;
  name: string;
  category: BimCategory;
  roomId?: string;
  /** Parametric BIM data surfaced in the inspector + future Buildity AI feed. */
  properties: {
    dimensions?: string;
    material?: string;
    thickness?: string;
    volume?: string;
    area?: string;
    fireRating?: string;
    manufacturer?: string;
    cost?: string;
    [key: string]: string | undefined;
  };
}

export interface Room {
  id: string;
  name: string;
  floorId: string;
  area: number; // m²
  /** Camera target for "jump into room" navigation. */
  focus: [number, number, number];
}

export interface Floor {
  id: string;
  name: string;
  level: number;
  elevation: number; // metres above ground
  rooms: Room[];
}

export type LightingPreset = "morning" | "afternoon" | "sunset" | "night";

export interface StagingPreset {
  id: string;
  name: string;
}

export interface MaterialOption {
  id: string;
  label: string;
  hex: string;
  roughness: number;
  metalness: number;
}

export interface MaterialSlot {
  id: string;
  surface: string; // e.g. "Flooring", "Walls", "Kitchen"
  target: "floor" | "wall" | "accent";
  options: MaterialOption[];
}

export interface ProjectAnalytics {
  views: number;
  avgSessionMin: number;
  vrSessions: number;
  topRoom: string;
}

export interface Project {
  id: string;
  name: string;
  client: string;
  type: "Residential" | "Commercial" | "Mixed-Use" | "Interior";
  status: ProcessingStage;
  thumbnailHue: number; // drives the generative cover gradient
  updatedAt: string;
  fileFormat: SupportedFormat;
  sizeMb: number;
  // Building data produced by the processing engine.
  floors: Floor[];
  objects: BimObject[];
  realEstate: {
    description: string;
    area: number;
    bedrooms: number;
    bathrooms: number;
    price?: string;
  };
  analytics: ProjectAnalytics;
}
