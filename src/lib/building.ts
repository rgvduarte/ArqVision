// Procedural building layout.
//
// In production the geometry comes from the AI processing engine after parsing
// an IFC / RVT / SKP file. For a zero-dependency, instantly explorable demo we
// describe a small two-storey house declaratively here and generate real
// Three.js geometry from it (see components/viewer/BuildingModel.tsx). The same
// data drives the floor + room navigation so everything stays in sync.

export type DoorEdge = "n" | "s" | "e" | "w";

export interface RoomCell {
  id: string;
  name: string;
  /** Footprint min-corner + size, in metres, on the X/Z plane. */
  minX: number;
  minZ: number;
  w: number;
  d: number;
  doors: DoorEdge[];
  /** Optional furnishing recipe keyed by virtual-staging preset. */
  furniture?: FurniturePiece[];
}

export interface FurniturePiece {
  kind: "sofa" | "bed" | "table" | "counter" | "rug" | "wardrobe";
  // local offset from room centre + footprint size + height
  dx: number;
  dz: number;
  w: number;
  d: number;
  h: number;
}

export interface FloorPlan {
  id: string;
  name: string;
  level: number;
  elevation: number;
  rooms: RoomCell[];
}

export const WALL_HEIGHT = 3.0;
export const WALL_THICKNESS = 0.18;
export const DOOR_WIDTH = 1.1;
export const DOOR_HEIGHT = 2.1;
export const FLOOR_GAP = 3.2; // storey-to-storey

export const BUILDING: FloorPlan[] = [
  {
    id: "floor-0",
    name: "Ground Floor",
    level: 0,
    elevation: 0,
    rooms: [
      {
        id: "living",
        name: "Living Room",
        minX: -6, minZ: -4.5, w: 7, d: 5,
        doors: ["e"],
        furniture: [
          { kind: "sofa", dx: -1.5, dz: 1.4, w: 3, d: 1, h: 0.8 },
          { kind: "table", dx: -1.5, dz: 0, w: 1.4, d: 0.7, h: 0.4 },
          { kind: "rug", dx: -1.5, dz: 0.4, w: 3.4, d: 2.2, h: 0.02 },
        ],
      },
      {
        id: "kitchen",
        name: "Kitchen",
        minX: 1, minZ: -4.5, w: 5, d: 5,
        doors: ["w", "n"],
        furniture: [
          { kind: "counter", dx: 0, dz: -1.8, w: 4, d: 0.7, h: 0.9 },
          { kind: "table", dx: 0, dz: 1, w: 1.6, d: 0.9, h: 0.75 },
        ],
      },
      {
        id: "laundry",
        name: "Laundry",
        minX: -6, minZ: 0.5, w: 4, d: 4,
        doors: ["e"],
        furniture: [{ kind: "counter", dx: 0, dz: -1.2, w: 3, d: 0.6, h: 0.9 }],
      },
      {
        id: "hall",
        name: "Hall",
        minX: -2, minZ: 0.5, w: 8, d: 4,
        doors: ["n", "w"],
      },
    ],
  },
  {
    id: "floor-1",
    name: "First Floor",
    level: 1,
    elevation: FLOOR_GAP,
    rooms: [
      {
        id: "master",
        name: "Master Suite",
        minX: -6, minZ: -4.5, w: 7, d: 5,
        doors: ["e"],
        furniture: [
          { kind: "bed", dx: -1, dz: 1, w: 2.2, d: 2.4, h: 0.6 },
          { kind: "wardrobe", dx: -3, dz: -1.8, w: 0.7, d: 2.5, h: 2.2 },
          { kind: "rug", dx: -1, dz: 1, w: 3, d: 3, h: 0.02 },
        ],
      },
      {
        id: "bath",
        name: "Bathroom",
        minX: 1, minZ: -4.5, w: 5, d: 2.5,
        doors: ["w"],
        furniture: [{ kind: "counter", dx: 0, dz: -0.8, w: 3, d: 0.6, h: 0.9 }],
      },
      {
        id: "bedroom-1",
        name: "Bedroom 1",
        minX: 1, minZ: -2, w: 5, d: 2.5,
        doors: ["w"],
        furniture: [{ kind: "bed", dx: 0, dz: 0, w: 1.5, d: 2, h: 0.6 }],
      },
      {
        id: "bedroom-2",
        name: "Bedroom 2",
        minX: -6, minZ: 0.5, w: 12, d: 4,
        doors: ["n"],
        furniture: [
          { kind: "bed", dx: -3, dz: 0, w: 1.5, d: 2, h: 0.6 },
          { kind: "wardrobe", dx: 4, dz: -1.4, w: 2.5, d: 0.6, h: 2.2 },
        ],
      },
    ],
  },
];

export function roomCenter(r: RoomCell): [number, number] {
  return [r.minX + r.w / 2, r.minZ + r.d / 2];
}

export function roomArea(r: RoomCell): number {
  return Math.round(r.w * r.d);
}
