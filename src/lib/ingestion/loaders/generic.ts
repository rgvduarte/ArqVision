// Generic mesh loaders (GLB / GLTF / OBJ / FBX / STL).
//
// These formats carry geometry but no building semantics, so the loader only
// returns a Three.js group; the building tree is inferred later by the analyzer
// (hierarchy + heuristic classification).

import * as THREE from "three";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";
import { OBJLoader } from "three/examples/jsm/loaders/OBJLoader.js";
import { FBXLoader } from "three/examples/jsm/loaders/FBXLoader.js";
import { STLLoader } from "three/examples/jsm/loaders/STLLoader.js";
import type { LoadResult } from "../types";

function wrap(object: THREE.Object3D): THREE.Group {
  if ((object as THREE.Group).isGroup) return object as THREE.Group;
  const g = new THREE.Group();
  g.add(object);
  return g;
}

export function loadGLTF(buffer: ArrayBuffer): Promise<LoadResult> {
  return new Promise((resolve, reject) => {
    const loader = new GLTFLoader();
    loader.parse(
      buffer,
      "",
      (gltf) => resolve({ root: wrap(gltf.scene) }),
      (err) => reject(new Error(`GLTF parse failed: ${String((err as { message?: string })?.message ?? err)}`)),
    );
  });
}

export function loadOBJ(text: string): LoadResult {
  const group = new OBJLoader().parse(text);
  return { root: wrap(group) };
}

export function loadFBX(buffer: ArrayBuffer): LoadResult {
  const group = new FBXLoader().parse(buffer, "");
  return { root: wrap(group) };
}

export function loadSTL(buffer: ArrayBuffer): LoadResult {
  const geometry = new STLLoader().parse(buffer);
  geometry.computeVertexNormals();
  const mesh = new THREE.Mesh(
    geometry,
    new THREE.MeshStandardMaterial({ color: 0xb8b5ad, roughness: 0.85, metalness: 0 }),
  );
  mesh.name = "STL Mesh";
  return { root: wrap(mesh) };
}
