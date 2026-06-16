// Processing Service — navigation & colliders
//
// Generates a walkable "navigation mesh" by sampling a grid over the footprint
// and raycasting down to find floor surfaces that have standing headroom, plus a
// safe first-person spawn point and the set of distinct floor levels. Also builds
// axis-aligned colliders (one per mesh) used as a broadphase by the walker.

import * as THREE from "three";
import type { NavData } from "../types";

const EYE_HEIGHT = 1.6;
const MIN_HEADROOM = 1.9;

export interface NavigationResult {
  nav: NavData;
  colliders: THREE.Box3[];
}

function collectMeshes(root: THREE.Object3D): THREE.Mesh[] {
  const meshes: THREE.Mesh[] = [];
  root.traverse((o) => {
    const m = o as THREE.Mesh;
    if (m.isMesh && m.geometry) meshes.push(m);
  });
  return meshes;
}

export function generateNavigation(
  root: THREE.Group,
  bbox: { min: [number, number, number]; max: [number, number, number]; size: [number, number, number] },
): NavigationResult {
  root.updateMatrixWorld(true);
  const meshes = collectMeshes(root);

  const colliders = meshes.map((m) => new THREE.Box3().setFromObject(m)).filter((b) => !b.isEmpty());

  const [minX, , minZ] = bbox.min;
  const [maxX, maxY, maxZ] = bbox.max;
  const [sx, , sz] = bbox.size;
  const maxDim = Math.max(sx, sz);
  const cellSize = THREE.MathUtils.clamp(maxDim / 40, 0.5, 1.5);

  const ray = new THREE.Raycaster();
  const down = new THREE.Vector3(0, -1, 0);
  const up = new THREE.Vector3(0, 1, 0);

  const cells: [number, number, number][] = [];
  const floorYs: number[] = [];

  for (let x = minX + cellSize / 2; x < maxX; x += cellSize) {
    for (let z = minZ + cellSize / 2; z < maxZ; z += cellSize) {
      ray.set(new THREE.Vector3(x, maxY + 2, z), down);
      const hits = ray.intersectObjects(meshes, false);
      if (hits.length === 0) continue;
      hits.sort((a, b) => a.point.y - b.point.y); // lowest surface first
      for (const h of hits) {
        const floorY = h.point.y;
        ray.set(new THREE.Vector3(x, floorY + 0.05, z), up);
        const upHits = ray.intersectObjects(meshes, false);
        const headroom = upHits.length ? upHits[0].distance : Infinity;
        if (headroom >= MIN_HEADROOM) {
          cells.push([x, floorY, z]);
          floorYs.push(floorY);
          break; // record the lowest walkable surface in this column
        }
      }
    }
  }

  const floorLevels = clusterLevels(floorYs);
  const spawn = pickSpawn(cells);

  return {
    nav: { spawn, cells, cellSize, floorLevels },
    colliders,
  };
}

function clusterLevels(ys: number[]): number[] {
  if (ys.length === 0) return [0];
  const sorted = [...ys].sort((a, b) => a - b);
  const levels: number[] = [];
  for (const y of sorted) {
    if (levels.length === 0 || y - levels[levels.length - 1] > 1.2) levels.push(y);
  }
  return levels;
}

function pickSpawn(cells: [number, number, number][]): [number, number, number] {
  if (cells.length === 0) return [0, EYE_HEIGHT, 0];
  // Prefer a ground-floor cell near the footprint centre.
  const groundY = Math.min(...cells.map((c) => c[1]));
  const ground = cells.filter((c) => c[1] - groundY < 1.2);
  let best = ground[0];
  let bestD = Infinity;
  for (const c of ground) {
    const d = c[0] * c[0] + c[2] * c[2];
    if (d < bestD) {
      bestD = d;
      best = c;
    }
  }
  return [best[0], best[1] + EYE_HEIGHT, best[2]];
}
