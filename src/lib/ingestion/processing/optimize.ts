// Processing Service — performance optimization
//
// Browser-side passes that genuinely run today:
//   • vertex welding (mergeVertices) to shrink geometry
//   • instancing: identical shared geometries → InstancedMesh (fewer draw calls)
//   • texture downscaling (large maps → power-of-two-ish capped size)
//
// Quadric mesh simplification + KTX2/Basis texture compression + true LOD
// generation are heavier and run server-side in the production pipeline (ECS);
// they are documented in ARCHITECTURE.md. This pass reports honest before/after
// stats either way.

import * as THREE from "three";
import { mergeVertices } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import type { ProcessingStats } from "../types";
import { triangleCount } from "./analyze";

const MAX_TEXTURE = 1024;

export interface OptimizeOptions {
  weld?: boolean;
  instancing?: boolean;
  textures?: boolean;
}

export function optimize(
  root: THREE.Group,
  base: Pick<ProcessingStats, "objects" | "colliders">,
  opts: OptimizeOptions = {},
): ProcessingStats {
  const { weld = true, instancing = true, textures = true } = opts;
  const t0 = now();

  let trianglesBefore = 0;
  let meshes = 0;
  let verticesBefore = 0;
  const meshList: THREE.Mesh[] = [];
  root.traverse((o) => {
    const m = o as THREE.Mesh;
    if (m.isMesh && m.geometry) {
      meshes++;
      meshList.push(m);
      const g = m.geometry as THREE.BufferGeometry;
      trianglesBefore += triangleCount(g);
      verticesBefore += g.getAttribute("position")?.count ?? 0;
    }
  });

  // 1) Vertex welding.
  let verticesAfter = verticesBefore;
  if (weld) {
    verticesAfter = 0;
    for (const m of meshList) {
      const g = m.geometry as THREE.BufferGeometry;
      if (!g.getIndex() && (g.getAttribute("position")?.count ?? 0) > 0) {
        // welding needs an indexed or de-indexed buffer; mergeVertices handles both
      }
      try {
        const merged = mergeVertices(g);
        merged.computeVertexNormals();
        m.geometry = merged;
        verticesAfter += merged.getAttribute("position")?.count ?? 0;
      } catch {
        verticesAfter += g.getAttribute("position")?.count ?? 0;
      }
    }
  }
  const verticesWelded = Math.max(0, verticesBefore - verticesAfter);

  // 2) Instancing: group meshes that share the exact same geometry + material.
  let instancedGroups = 0;
  let instancedSaved = 0;
  if (instancing) {
    const groups = new Map<string, THREE.Mesh[]>();
    for (const m of meshList) {
      if (!m.parent) continue;
      const matId = Array.isArray(m.material) ? m.material.map((x) => x.uuid).join(",") : (m.material as THREE.Material).uuid;
      const key = `${(m.geometry as THREE.BufferGeometry).uuid}|${matId}`;
      (groups.get(key) ?? groups.set(key, []).get(key)!).push(m);
    }
    for (const group of groups.values()) {
      if (group.length < 4) continue; // only worth instancing repeated geometry
      const sample = group[0];
      const inst = new THREE.InstancedMesh(
        sample.geometry as THREE.BufferGeometry,
        sample.material as THREE.Material,
        group.length,
      );
      inst.castShadow = true;
      inst.receiveShadow = true;
      const ids: string[] = [];
      group.forEach((m, i) => {
        m.updateWorldMatrix(true, false);
        inst.setMatrixAt(i, m.matrixWorld);
        ids.push(String(m.userData.elementId ?? m.uuid));
        m.removeFromParent();
      });
      inst.instanceMatrix.needsUpdate = true;
      inst.userData.instanceElementIds = ids; // preserve selection mapping
      root.add(inst);
      instancedGroups++;
      instancedSaved += group.length - 1;
    }
  }

  // 3) Texture downscaling.
  let texturesResized = 0;
  if (textures) {
    const seen = new Set<string>();
    root.traverse((o) => {
      const m = o as THREE.Mesh;
      if (!(m as any).material) return;
      const mats = Array.isArray(m.material) ? m.material : [m.material];
      for (const mat of mats) {
        for (const key of ["map", "normalMap", "roughnessMap", "metalnessMap", "emissiveMap", "aoMap"] as const) {
          const tex = (mat as any)[key] as THREE.Texture | undefined;
          if (tex?.image && !seen.has(tex.uuid)) {
            seen.add(tex.uuid);
            if (downscaleTexture(tex)) texturesResized++;
          }
        }
      }
    });
  }

  // Final counts.
  let triangles = 0;
  let drawCalls = 0;
  root.traverse((o) => {
    const m = o as THREE.Mesh;
    if ((m as THREE.InstancedMesh).isInstancedMesh) {
      drawCalls++;
      triangles += triangleCount((m as THREE.Mesh).geometry as THREE.BufferGeometry);
    } else if (m.isMesh && m.geometry) {
      drawCalls++;
      triangles += triangleCount(m.geometry as THREE.BufferGeometry);
    }
  });

  return {
    objects: base.objects,
    meshes,
    triangles,
    drawCalls,
    instancedGroups,
    instancedSaved,
    texturesResized,
    verticesWelded,
    colliders: base.colliders,
    triangleReduction: trianglesBefore > 0 ? Math.max(0, 1 - triangles / trianglesBefore) : 0,
    durationMs: Math.round(now() - t0),
  };
}

function downscaleTexture(tex: THREE.Texture): boolean {
  const img = tex.image as { width?: number; height?: number };
  const w = img?.width ?? 0;
  const h = img?.height ?? 0;
  if (w <= MAX_TEXTURE && h <= MAX_TEXTURE) return false;
  if (typeof document === "undefined") return false; // server: handled by ECS pipeline
  try {
    const scale = MAX_TEXTURE / Math.max(w, h);
    const canvas = document.createElement("canvas");
    canvas.width = Math.max(1, Math.round(w * scale));
    canvas.height = Math.max(1, Math.round(h * scale));
    const ctx = canvas.getContext("2d");
    if (!ctx) return false;
    ctx.drawImage(tex.image as CanvasImageSource, 0, 0, canvas.width, canvas.height);
    tex.image = canvas;
    tex.needsUpdate = true;
    tex.generateMipmaps = true;
    return true;
  } catch {
    return false;
  }
}

function now(): number {
  return typeof performance !== "undefined" ? performance.now() : Date.now();
}
