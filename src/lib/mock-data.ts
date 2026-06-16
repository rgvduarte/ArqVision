import {
  BUILDING,
  roomArea,
  roomCenter,
  FLOOR_GAP,
} from "./building";
import type {
  BimObject,
  Floor,
  MaterialSlot,
  Project,
  StagingPreset,
} from "./types";

// ---- Derive the navigation model from the procedural building layout ----

const floors: Floor[] = BUILDING.map((fp) => ({
  id: fp.id,
  name: fp.name,
  level: fp.level,
  elevation: fp.elevation,
  rooms: fp.rooms.map((r) => {
    const [cx, cz] = roomCenter(r);
    return {
      id: r.id,
      name: r.name,
      floorId: fp.id,
      area: roomArea(r),
      focus: [cx, fp.elevation + 1.6, cz] as [number, number, number],
    };
  }),
}));

// A representative slice of the BIM object database the engine would extract.
const objects: BimObject[] = [
  {
    id: "obj-wall-ext",
    name: "Exterior Wall — Type A",
    category: "Wall",
    roomId: "living",
    properties: {
      dimensions: "7.00 × 3.00 m",
      material: "Reinforced Concrete + EIFS",
      thickness: "300 mm",
      volume: "6.30 m³",
      area: "21.0 m²",
      fireRating: "REI 120",
      manufacturer: "Sika",
      cost: "€ 2,940",
    },
  },
  {
    id: "obj-slab-gf",
    name: "Ground Slab",
    category: "Slab",
    properties: {
      dimensions: "12.0 × 9.0 m",
      material: "C30/37 Concrete",
      thickness: "250 mm",
      volume: "27.0 m³",
      area: "108 m²",
      fireRating: "REI 90",
      cost: "€ 9,180",
    },
  },
  {
    id: "obj-window-living",
    name: "Picture Window — Living",
    category: "Window",
    roomId: "living",
    properties: {
      dimensions: "2.40 × 1.80 m",
      material: "Triple-glazed, Aluminium frame",
      area: "4.32 m²",
      manufacturer: "Schüco",
      cost: "€ 3,200",
      uValue: "0.8 W/m²K",
    },
  },
  {
    id: "obj-door-hall",
    name: "Entrance Door",
    category: "Door",
    roomId: "hall",
    properties: {
      dimensions: "1.10 × 2.10 m",
      material: "Solid oak core, steel security frame",
      fireRating: "EI 30",
      manufacturer: "Hörmann",
      cost: "€ 1,850",
    },
  },
  {
    id: "obj-stair",
    name: "Main Staircase",
    category: "Staircase",
    properties: {
      dimensions: "16 risers · 175 mm",
      material: "Oak treads on steel stringer",
      cost: "€ 6,400",
    },
  },
  {
    id: "obj-roof",
    name: "Flat Roof Assembly",
    category: "Roof",
    properties: {
      dimensions: "12.0 × 9.0 m",
      material: "Inverted warm roof, XPS insulation",
      thickness: "420 mm",
      area: "108 m²",
      fireRating: "BROOF(t4)",
      cost: "€ 12,600",
    },
  },
];

export const MATERIAL_SLOTS: MaterialSlot[] = [
  {
    id: "flooring",
    surface: "Flooring",
    target: "floor",
    options: [
      { id: "wood", label: "Oak", hex: "#b08453", roughness: 0.6, metalness: 0 },
      { id: "stone", label: "Travertine", hex: "#cdc4b4", roughness: 0.8, metalness: 0 },
      { id: "micro", label: "Microcement", hex: "#9b9890", roughness: 0.9, metalness: 0 },
      { id: "dark", label: "Smoked Walnut", hex: "#5a4536", roughness: 0.55, metalness: 0 },
    ],
  },
  {
    id: "walls",
    surface: "Walls",
    target: "wall",
    options: [
      { id: "white", label: "Soft White", hex: "#ece9e3", roughness: 0.95, metalness: 0 },
      { id: "clay", label: "Warm Clay", hex: "#cbb6a0", roughness: 0.95, metalness: 0 },
      { id: "stone", label: "Stone", hex: "#a7a39b", roughness: 0.9, metalness: 0 },
      { id: "ink", label: "Graphite", hex: "#3a3c44", roughness: 0.9, metalness: 0 },
    ],
  },
  {
    id: "kitchen",
    surface: "Kitchen",
    target: "accent",
    options: [
      { id: "marble", label: "Carrara", hex: "#e8e8ea", roughness: 0.3, metalness: 0.1 },
      { id: "brass", label: "Brushed Brass", hex: "#b8924f", roughness: 0.35, metalness: 0.85 },
      { id: "forest", label: "Forest", hex: "#2f4a3f", roughness: 0.6, metalness: 0.1 },
      { id: "terra", label: "Terracotta", hex: "#b8694a", roughness: 0.7, metalness: 0 },
    ],
  },
];

export const STAGING_PRESETS: StagingPreset[] = [
  { id: "empty", name: "Empty House" },
  { id: "modern", name: "Modern" },
  { id: "minimalist", name: "Minimalist" },
  { id: "luxury", name: "Luxury" },
  { id: "scandinavian", name: "Scandinavian" },
];

const baseProject: Omit<Project, "id" | "name" | "client" | "thumbnailHue" | "updatedAt"> = {
  type: "Residential",
  status: "ready",
  fileFormat: "IFC",
  sizeMb: 248,
  floors,
  objects,
  realEstate: {
    description:
      "A light-filled contemporary home with open-plan ground floor, seamless indoor–outdoor living and a private master suite.",
    area: 216,
    bedrooms: 3,
    bathrooms: 2,
    price: "€ 845,000",
  },
  analytics: {
    views: 1284,
    avgSessionMin: 6.4,
    vrSessions: 73,
    topRoom: "Living Room",
  },
};

export const PROJECTS: Project[] = [
  {
    ...baseProject,
    id: "villa-aurora",
    name: "Villa Aurora",
    client: "Atelier Norð",
    thumbnailHue: 222,
    updatedAt: "2026-06-14",
  },
  {
    ...baseProject,
    id: "lumen-residences",
    name: "Lumen Residences",
    client: "Skyline Developments",
    type: "Mixed-Use",
    thumbnailHue: 158,
    updatedAt: "2026-06-11",
    fileFormat: "RVT",
    sizeMb: 512,
    realEstate: { ...baseProject.realEstate, price: "€ 1,250,000", area: 312 },
  },
  {
    ...baseProject,
    id: "atrium-loft",
    name: "Atrium Loft",
    client: "Form Studio",
    type: "Interior",
    thumbnailHue: 28,
    updatedAt: "2026-06-08",
    fileFormat: "SKP",
    sizeMb: 96,
  },
  {
    ...baseProject,
    id: "harbor-offices",
    name: "Harbor Offices",
    client: "Meridian Group",
    type: "Commercial",
    status: "optimizing",
    thumbnailHue: 268,
    updatedAt: "2026-06-16",
    fileFormat: "GLB",
    sizeMb: 134,
  },
];

export function getProject(id: string): Project | undefined {
  return PROJECTS.find((p) => p.id === id);
}

export { FLOOR_GAP };
