// Pure geometry generation: turns the declarative building layout into concrete
// box specs (walls, door lintels, slabs, windows). Shared edges between rooms
// are merged into single spans so coincident faces never z-fight, and door
// openings are punched as gaps with a lintel above.

import {
  BUILDING,
  DOOR_HEIGHT,
  DOOR_WIDTH,
  WALL_HEIGHT,
  WALL_THICKNESS,
  type FloorPlan,
} from "./building";

export type BoxKind = "wall" | "lintel" | "slab" | "window" | "furniture" | "roof";

export interface Box {
  position: [number, number, number];
  size: [number, number, number];
  kind: BoxKind;
  /** BIM object this box maps to (for the inspector). */
  objectId?: string;
  /** Material slot target so the configurator can repaint it. */
  surface?: "floor" | "wall" | "accent" | "neutral";
}

const EPS = 0.01;

interface Edge {
  axis: "x" | "z"; // direction the wall runs
  fixed: number; // the constant coordinate
  a: number;
  b: number; // span along the run axis
  door: boolean;
  doorCenter: number;
}

function mergeEdges(edges: Edge[]): Edge[] {
  // Group by axis + fixed coordinate, then merge overlapping spans, OR-ing doors.
  const groups = new Map<string, Edge[]>();
  for (const e of edges) {
    const key = `${e.axis}:${e.fixed.toFixed(2)}`;
    (groups.get(key) ?? groups.set(key, []).get(key)!).push(e);
  }
  const out: Edge[] = [];
  for (const list of groups.values()) {
    list.sort((p, q) => p.a - q.a);
    let cur = { ...list[0], doors: list[0].door ? [list[0].doorCenter] : [] as number[] };
    const flush = () => {
      // Emit one merged edge per door (we keep doors as a list via doorCenter trick).
      for (const d of cur.doors.length ? cur.doors : [NaN]) {
        out.push({ axis: cur.axis, fixed: cur.fixed, a: cur.a, b: cur.b, door: !Number.isNaN(d), doorCenter: d });
      }
    };
    for (let i = 1; i < list.length; i++) {
      const e = list[i];
      if (e.a <= cur.b + EPS) {
        cur.b = Math.max(cur.b, e.b);
        if (e.door) cur.doors.push(e.doorCenter);
      } else {
        flush();
        cur = { ...e, doors: e.door ? [e.doorCenter] : [] };
      }
    }
    flush();
  }
  return out;
}

function pushWall(boxes: Box[], e: Edge, elevation: number) {
  const y0 = elevation;
  const len = e.b - e.a;
  const isX = e.axis === "x";

  const makeSeg = (segA: number, segB: number, h: number, yBase: number) => {
    const c = (segA + segB) / 2;
    const l = Math.max(segB - segA, 0.001);
    boxes.push({
      kind: "wall",
      surface: "wall",
      objectId: "obj-wall-ext",
      position: isX ? [c, yBase + h / 2, e.fixed] : [e.fixed, yBase + h / 2, c],
      size: isX ? [l, h, WALL_THICKNESS] : [WALL_THICKNESS, h, l],
    });
  };

  if (!e.door || Number.isNaN(e.doorCenter)) {
    makeSeg(e.a, e.b, WALL_HEIGHT, y0);
    return;
  }
  const half = DOOR_WIDTH / 2;
  const c = Math.min(Math.max(e.doorCenter, e.a + half + 0.1), e.b - half - 0.1);
  makeSeg(e.a, c - half, WALL_HEIGHT, y0); // before opening
  makeSeg(c + half, e.b, WALL_HEIGHT, y0); // after opening
  // Lintel above the doorway.
  const lc = c;
  const ll = DOOR_WIDTH;
  boxes.push({
    kind: "lintel",
    surface: "wall",
    objectId: "obj-door-hall",
    position: isX ? [lc, y0 + (DOOR_HEIGHT + WALL_HEIGHT) / 2, e.fixed] : [e.fixed, y0 + (DOOR_HEIGHT + WALL_HEIGHT) / 2, lc],
    size: isX ? [ll, WALL_HEIGHT - DOOR_HEIGHT, WALL_THICKNESS] : [WALL_THICKNESS, WALL_HEIGHT - DOOR_HEIGHT, ll],
  });
  void len;
}

export interface FloorGeometry {
  id: string;
  level: number;
  elevation: number;
  bounds: { minX: number; minZ: number; maxX: number; maxZ: number };
  boxes: Box[];
}

export function buildFloorGeometry(fp: FloorPlan, isTop: boolean): FloorGeometry {
  const boxes: Box[] = [];
  const edges: Edge[] = [];

  let minX = Infinity, minZ = Infinity, maxX = -Infinity, maxZ = -Infinity;

  for (const r of fp.rooms) {
    const x0 = r.minX, x1 = r.minX + r.w, z0 = r.minZ, z1 = r.minZ + r.d;
    minX = Math.min(minX, x0); minZ = Math.min(minZ, z0);
    maxX = Math.max(maxX, x1); maxZ = Math.max(maxZ, z1);

    // Four edges; door flag from the room's `doors` list.
    edges.push({ axis: "x", fixed: z0, a: x0, b: x1, door: r.doors.includes("s"), doorCenter: (x0 + x1) / 2 });
    edges.push({ axis: "x", fixed: z1, a: x0, b: x1, door: r.doors.includes("n"), doorCenter: (x0 + x1) / 2 });
    edges.push({ axis: "z", fixed: x0, a: z0, b: z1, door: r.doors.includes("w"), doorCenter: (z0 + z1) / 2 });
    edges.push({ axis: "z", fixed: x1, a: z0, b: z1, door: r.doors.includes("e"), doorCenter: (z0 + z1) / 2 });

    // Furniture (only when a layout is requested by the staging preset).
    if (r.furniture) {
      const [cx, cz] = [x0 + r.w / 2, z0 + r.d / 2];
      for (const f of r.furniture) {
        const isAccent = f.kind === "counter";
        boxes.push({
          kind: "furniture",
          surface: isAccent ? "accent" : "neutral",
          position: [cx + f.dx, fp.elevation + f.h / 2 + 0.02, cz + f.dz],
          size: [f.w, f.h, f.d],
        });
      }
    }
  }

  for (const e of mergeEdges(edges)) pushWall(boxes, e, fp.elevation);

  // Floor slab covering the footprint.
  const w = maxX - minX, d = maxZ - minZ;
  boxes.push({
    kind: "slab",
    surface: "floor",
    objectId: "obj-slab-gf",
    position: [minX + w / 2, fp.elevation - 0.05, minZ + d / 2],
    size: [w, 0.1, d],
  });

  // Roof on the top floor.
  if (isTop) {
    boxes.push({
      kind: "roof",
      surface: "neutral",
      objectId: "obj-roof",
      position: [minX + w / 2, fp.elevation + WALL_HEIGHT + 0.1, minZ + d / 2],
      size: [w + 0.4, 0.2, d + 0.4],
    });
  }

  // A picture window on the south facade of each floor (emissive panel).
  boxes.push({
    kind: "window",
    surface: "neutral",
    objectId: "obj-window-living",
    position: [minX + w * 0.28, fp.elevation + 1.5, minZ - 0.02],
    size: [2.4, 1.8, WALL_THICKNESS + 0.06],
  });

  return {
    id: fp.id,
    level: fp.level,
    elevation: fp.elevation,
    bounds: { minX, minZ, maxX, maxZ },
    boxes,
  };
}

export function buildBuilding(): FloorGeometry[] {
  return BUILDING.map((fp, i) => buildFloorGeometry(fp, i === BUILDING.length - 1));
}
