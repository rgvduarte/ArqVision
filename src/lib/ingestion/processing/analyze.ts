// Processing Service — building intelligence for non-IFC formats.
//
// GLB/OBJ/FBX carry geometry but no semantics. We recover a building tree by
// (1) classifying each mesh from its node name + geometric signature, and
// (2) clustering meshes into storeys by vertical position. IFC skips all of this
// because its loader already emits a real tree.

import * as THREE from "three";
import type { BuildingNode, ElementCategory, ObjectMetadata, PropertyEntry } from "../types";

const NAME_RULES: [RegExp, ElementCategory][] = [
  [/\b(wall|mur|parede|wand)\b/i, "Wall"],
  [/\b(door|porta|tür|puerta)\b/i, "Door"],
  [/\b(window|janela|fenster|ventana|glazing)\b/i, "Window"],
  [/\b(roof|telhado|dach|cubierta)\b/i, "Roof"],
  [/\b(floor|slab|laje|boden|piso|ceiling)\b/i, "Slab"],
  [/\b(stair|escada|treppe|escalera|step)\b/i, "Staircase"],
  [/\b(column|beam|pillar|coluna|viga|structure)\b/i, "Structure"],
  [/\b(sofa|chair|table|bed|desk|cabinet|furniture|mobil|kitchen|lamp|sink)\b/i, "Furniture"],
];

/** Classify a mesh from its name, falling back to a geometric signature. */
export function classifyMesh(mesh: THREE.Mesh, box: THREE.Box3): ElementCategory {
  const name = `${mesh.name} ${mesh.parent?.name ?? ""}`;
  for (const [re, cat] of NAME_RULES) if (re.test(name)) return cat;

  const size = box.getSize(new THREE.Vector3());
  const [w, h, d] = [size.x, size.y, size.z];
  const footprint = w * d;
  const thin = Math.min(w, d);

  // Large & flat & low ⇒ slab/floor. Tall & thin & long ⇒ wall. Else furniture.
  if (h < 0.6 && footprint > 6) return "Slab";
  if (h > 1.8 && thin < 0.5 && Math.max(w, d) > 1.5) return "Wall";
  if (h > 1.6 && footprint < 4) return "Structure";
  return "Furniture";
}

export interface AnalyzeResult {
  tree: BuildingNode;
  metadata: Map<string, ObjectMetadata>;
}

/** Build metadata + a storey/category tree for a generic mesh model. */
export function analyzeGeneric(root: THREE.Group, modelName: string): AnalyzeResult {
  root.updateMatrixWorld(true);
  const metadata = new Map<string, ObjectMetadata>();

  interface Item { id: string; name: string; category: ElementCategory; box: THREE.Box3; centerY: number }
  const items: Item[] = [];

  let counter = 0;
  root.traverse((obj) => {
    const mesh = obj as THREE.Mesh;
    if (!mesh.isMesh || !mesh.geometry) return;
    const box = new THREE.Box3().setFromObject(mesh);
    if (box.isEmpty()) return;
    const category = classifyMesh(mesh, box);
    const id = mesh.uuid;
    mesh.userData.elementId = id;
    const name = mesh.name || `${category} ${++counter}`;
    const size = box.getSize(new THREE.Vector3());
    const tris = triangleCount(mesh.geometry as THREE.BufferGeometry);
    const props: PropertyEntry[] = [
      { name: "Source", value: "Derived (no BIM data)", group: "Identity" },
      { name: "Dimensions", value: `${size.x.toFixed(2)} × ${size.y.toFixed(2)} × ${size.z.toFixed(2)} m`, group: "Geometry" },
      { name: "Triangles", value: tris.toLocaleString(), group: "Geometry" },
    ];
    metadata.set(id, {
      id,
      name,
      category,
      bbox: { min: [box.min.x, box.min.y, box.min.z], max: [box.max.x, box.max.y, box.max.z] },
      properties: props,
    });
    items.push({ id, name, category, box, centerY: (box.min.y + box.max.y) / 2 });
  });

  const tree = clusterStoreys(items, modelName);
  return { tree, metadata };
}

function clusterStoreys(
  items: { id: string; name: string; category: ElementCategory; centerY: number; box: THREE.Box3 }[],
  modelName: string,
): BuildingNode {
  if (items.length === 0) {
    return { id: "root", name: modelName, kind: "project", children: [], objectIds: [] };
  }
  // Estimate a storey height from the overall vertical extent.
  const ys = items.map((i) => i.centerY).sort((a, b) => a - b);
  const span = ys[ys.length - 1] - ys[0];
  const storeyHeight = 3; // metres, typical residential
  const storeyCount = Math.max(1, Math.round(span / storeyHeight) || 1);
  const base = ys[0];

  const buckets = new Map<number, typeof items>();
  for (const it of items) {
    const level = storeyCount <= 1 ? 0 : Math.min(storeyCount - 1, Math.floor((it.centerY - base) / storeyHeight));
    (buckets.get(level) ?? buckets.set(level, []).get(level)!).push(it);
  }

  const storeys: BuildingNode[] = [...buckets.entries()]
    .sort((a, b) => a[0] - b[0])
    .map(([level, group]) => {
      const byCat = new Map<ElementCategory, typeof items>();
      for (const it of group) (byCat.get(it.category) ?? byCat.set(it.category, []).get(it.category)!).push(it);
      const children: BuildingNode[] = [...byCat.entries()]
        .sort((a, b) => a[0].localeCompare(b[0]))
        .map(([cat, list]) => ({
          id: `cat-${level}-${cat}`,
          name: `${cat}s`,
          kind: "category",
          category: cat,
          children: list.map((it) => ({ id: it.id, name: it.name, kind: "element" as const, category: it.category, children: [], objectIds: [it.id] })),
          objectIds: list.map((it) => it.id),
        }));
      return {
        id: `storey-${level}`,
        name: storeyCount === 1 ? "Building" : `Level ${level}`,
        kind: "storey",
        elevation: base + level * storeyHeight,
        children,
        objectIds: group.map((it) => it.id),
      };
    });

  return {
    id: "root",
    name: modelName,
    kind: "project",
    children: storeys,
    objectIds: items.map((it) => it.id),
  };
}

export function triangleCount(geometry: THREE.BufferGeometry): number {
  const index = geometry.getIndex();
  const pos = geometry.getAttribute("position");
  if (index) return index.count / 3;
  return pos ? pos.count / 3 : 0;
}
