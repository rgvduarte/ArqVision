// Processing Service — normalization
//
// Detects units, brings the model into metres, and recenters it so the footprint
// sits on the origin with the lowest point at y=0 (ready for a ground plane and a
// first-person walker). Returns world-space bounds.

import * as THREE from "three";
import type { UnitInfo } from "../types";

export interface NormalizeResult {
  units: UnitInfo;
  bbox: { min: [number, number, number]; max: [number, number, number]; size: [number, number, number] };
}

/** Infer linear units from sheer extent when the format doesn't declare them. */
function inferUnits(maxDim: number): UnitInfo {
  // A real building's largest dimension is ~3–150 m. Much larger ⇒ sub-metre units.
  if (maxDim > 5000) return { source: "millimetre", toMetres: 0.001, declared: false };
  if (maxDim > 500) return { source: "centimetre", toMetres: 0.01, declared: false };
  return { source: "metre", toMetres: 1, declared: false };
}

export function normalize(root: THREE.Group, knownUnits?: UnitInfo): NormalizeResult {
  root.updateMatrixWorld(true);
  let box = new THREE.Box3().setFromObject(root);
  if (box.isEmpty()) {
    return { units: knownUnits ?? { source: "unknown", toMetres: 1, declared: false }, bbox: { min: [0, 0, 0], max: [0, 0, 0], size: [0, 0, 0] } };
  }

  const size = box.getSize(new THREE.Vector3());
  // Loaders that declare units (IFC via web-ifc) already emit metric geometry, so
  // we only rescale when units were *inferred* from a unitless format's extent.
  const inferred = !knownUnits;
  const units = knownUnits ?? inferUnits(Math.max(size.x, size.y, size.z));

  if (inferred && units.toMetres !== 1) {
    root.scale.multiplyScalar(units.toMetres);
    root.updateMatrixWorld(true);
    box = new THREE.Box3().setFromObject(root);
  }

  // Recenter: x/z centred on origin, y resting on the ground.
  const center = box.getCenter(new THREE.Vector3());
  root.position.x -= center.x;
  root.position.z -= center.z;
  root.position.y -= box.min.y;
  root.updateMatrixWorld(true);

  const final = new THREE.Box3().setFromObject(root);
  const fSize = final.getSize(new THREE.Vector3());
  return {
    units,
    bbox: {
      min: [final.min.x, final.min.y, final.min.z],
      max: [final.max.x, final.max.y, final.max.z],
      size: [fSize.x, fSize.y, fSize.z],
    },
  };
}
