// IFC loader (web-ifc / WASM).
//
// Unlike the generic loaders, IFC carries full building semantics, so this module
// produces real geometry *and* a real spatial tree + per-element metadata
// (property sets, quantities) — no heuristics required. web-ifc returns Y-up
// geometry with interleaved position+normal vertices (stride 6); transforms are
// column-major 4x4 matrices.

import * as THREE from "three";
import type {
  BuildingNode,
  ElementCategory,
  LoadResult,
  ObjectMetadata,
  PropertyEntry,
  UnitInfo,
} from "../types";

type IfcModule = typeof import("web-ifc");
type IfcApi = import("web-ifc").IfcAPI;

let apiPromise: Promise<{ api: IfcApi; W: IfcModule }> | null = null;

/** Lazily initialise a single browser web-ifc instance (WASM served from /wasm). */
export async function getIfcApi() {
  if (!apiPromise) {
    apiPromise = (async () => {
      const W = await import("web-ifc");
      const api = new W.IfcAPI();
      api.SetWasmPath("/wasm/", true);
      await api.Init();
      return { api, W };
    })();
  }
  return apiPromise;
}

export async function loadIFC(buffer: ArrayBuffer): Promise<LoadResult> {
  const { api, W } = await getIfcApi();
  const modelID = api.OpenModel(new Uint8Array(buffer), { COORDINATE_TO_ORIGIN: true });
  try {
    return parseOpenedModel(api, W, modelID);
  } finally {
    api.CloseModel(modelID);
  }
}

// ── category mapping ────────────────────────────────────────────────────────

function typeTable(W: IfcModule): [number, ElementCategory, string][] {
  return [
    [W.IFCWALL, "Wall", "IfcWall"],
    [W.IFCWALLSTANDARDCASE, "Wall", "IfcWallStandardCase"],
    [W.IFCSLAB, "Slab", "IfcSlab"],
    [W.IFCROOF, "Roof", "IfcRoof"],
    [W.IFCDOOR, "Door", "IfcDoor"],
    [W.IFCWINDOW, "Window", "IfcWindow"],
    [W.IFCFURNISHINGELEMENT, "Furniture", "IfcFurnishingElement"],
    [W.IFCSTAIR, "Staircase", "IfcStair"],
    [W.IFCSTAIRFLIGHT, "Staircase", "IfcStairFlight"],
    [W.IFCCOLUMN, "Structure", "IfcColumn"],
    [W.IFCBEAM, "Structure", "IfcBeam"],
    [W.IFCMEMBER, "Structure", "IfcMember"],
    [W.IFCFOOTING, "Structure", "IfcFooting"],
    [W.IFCSPACE, "Space", "IfcSpace"],
  ];
}

function buildTypeMaps(api: IfcApi, W: IfcModule, modelID: number) {
  const categoryById = new Map<number, ElementCategory>();
  const typeNameById = new Map<number, string>();
  for (const [code, category, name] of typeTable(W)) {
    let ids;
    try {
      ids = api.GetLineIDsWithType(modelID, code);
    } catch {
      continue;
    }
    for (let i = 0; i < ids.size(); i++) {
      const id = ids.get(i);
      categoryById.set(id, category);
      typeNameById.set(id, name);
    }
  }
  return { categoryById, typeNameById };
}

// ── units ───────────────────────────────────────────────────────────────────

function detectUnits(api: IfcApi, W: IfcModule, modelID: number): UnitInfo {
  const fallback: UnitInfo = { source: "metre", toMetres: 1, declared: false };
  try {
    const projects = api.GetLineIDsWithType(modelID, W.IFCPROJECT);
    if (projects.size() === 0) return fallback;
    const project = api.GetLine(modelID, projects.get(0));
    const unitsRef = project.UnitsInContext;
    if (!unitsRef) return fallback;
    const assignment = api.GetLine(modelID, unitsRef.value);
    for (const u of assignment.Units ?? []) {
      const unit = api.GetLine(modelID, u.value);
      if (unit.UnitType?.value !== "LENGTHUNIT") continue;
      const name = unit.Name?.value as string | undefined;
      const prefix = unit.Prefix?.value as string | undefined;
      if (name === "METRE") {
        const map: Record<string, [UnitInfo["source"], number]> = {
          MILLI: ["millimetre", 0.001],
          CENTI: ["centimetre", 0.01],
        };
        const [source, toMetres] = map[prefix ?? ""] ?? (["metre", 1] as ["metre", number]);
        return { source, toMetres, declared: true };
      }
    }
  } catch {
    /* defensive: fall through to metres */
  }
  return fallback;
}

// ── geometry ──────────────────────────────────────────────────────────────────

const ref = (h: { value?: number } | undefined | null) => (h && typeof h.value === "number" ? h.value : null);

/** Exported for server-side testing; the browser path goes through loadIFC. */
export function parseOpenedModel(api: IfcApi, W: IfcModule, modelID: number): LoadResult {
  const units = detectUnits(api, W, modelID);
  const { categoryById, typeNameById } = buildTypeMaps(api, W, modelID);

  const root = new THREE.Group();
  root.name = "IFC Model";
  const groupByElement = new Map<number, THREE.Group>();
  const bboxByElement = new Map<number, THREE.Box3>();
  const materialCache = new Map<string, THREE.MeshStandardMaterial>();

  const getMaterial = (c: { x: number; y: number; z: number; w: number }) => {
    const key = `${c.x.toFixed(2)}|${c.y.toFixed(2)}|${c.z.toFixed(2)}|${c.w.toFixed(2)}`;
    let m = materialCache.get(key);
    if (!m) {
      m = new THREE.MeshStandardMaterial({
        color: new THREE.Color(c.x, c.y, c.z),
        roughness: 0.75,
        metalness: 0.02,
        transparent: c.w < 0.999,
        opacity: c.w,
        side: c.w < 0.999 ? THREE.DoubleSide : THREE.FrontSide,
      });
      materialCache.set(key, m);
    }
    return m;
  };

  api.StreamAllMeshes(modelID, (flatMesh) => {
    const eid = flatMesh.expressID;
    const placed = flatMesh.geometries;
    let group = groupByElement.get(eid);
    if (!group) {
      group = new THREE.Group();
      group.userData.elementId = String(eid);
      groupByElement.set(eid, group);
      root.add(group);
    }
    const eb = bboxByElement.get(eid) ?? new THREE.Box3().makeEmpty();

    for (let i = 0; i < placed.size(); i++) {
      const pg = placed.get(i);
      const ifcGeo = api.GetGeometry(modelID, pg.geometryExpressID);
      const verts = api.GetVertexArray(ifcGeo.GetVertexData(), ifcGeo.GetVertexDataSize());
      const indices = api.GetIndexArray(ifcGeo.GetIndexData(), ifcGeo.GetIndexDataSize());

      const vertexCount = verts.length / 6;
      const positions = new Float32Array(vertexCount * 3);
      const normals = new Float32Array(vertexCount * 3);
      for (let v = 0; v < vertexCount; v++) {
        positions[v * 3] = verts[v * 6];
        positions[v * 3 + 1] = verts[v * 6 + 1];
        positions[v * 3 + 2] = verts[v * 6 + 2];
        normals[v * 3] = verts[v * 6 + 3];
        normals[v * 3 + 1] = verts[v * 6 + 4];
        normals[v * 3 + 2] = verts[v * 6 + 5];
      }
      const geometry = new THREE.BufferGeometry();
      geometry.setAttribute("position", new THREE.BufferAttribute(positions, 3));
      geometry.setAttribute("normal", new THREE.BufferAttribute(normals, 3));
      geometry.setIndex(new THREE.BufferAttribute(new Uint32Array(indices), 1));

      const matrix = new THREE.Matrix4().fromArray(pg.flatTransformation as unknown as number[]);
      geometry.applyMatrix4(matrix); // bake placement so each element is self-contained

      const mesh = new THREE.Mesh(geometry, getMaterial(pg.color));
      mesh.castShadow = true;
      mesh.receiveShadow = true;
      mesh.userData.elementId = String(eid);
      group.add(mesh);
      eb.expandByObject(mesh);
      ifcGeo.delete();
    }
    bboxByElement.set(eid, eb);
  });

  // Metadata: name + category + bbox for every element that produced geometry.
  const metadata = new Map<string, ObjectMetadata>();
  const propsByElement = extractProperties(api, W, modelID);
  for (const [eid, bb] of bboxByElement) {
    const line = safeLine(api, modelID, eid);
    const name = (line?.Name?.value as string) || typeNameById.get(eid) || `#${eid}`;
    const category = categoryById.get(eid) ?? "Other";
    const min = bb.min, max = bb.max;
    const props: PropertyEntry[] = [];
    if (typeNameById.get(eid)) props.push({ name: "IFC Type", value: typeNameById.get(eid)!, group: "Identity" });
    if (line?.ObjectType?.value) props.push({ name: "Object Type", value: String(line.ObjectType.value), group: "Identity" });
    if (line?.GlobalId?.value) props.push({ name: "Global Id", value: String(line.GlobalId.value), group: "Identity" });
    const dx = max.x - min.x, dy = max.y - min.y, dz = max.z - min.z;
    if (isFinite(dx)) props.push({ name: "Dimensions", value: `${dx.toFixed(2)} × ${dy.toFixed(2)} × ${dz.toFixed(2)} m`, group: "Geometry" });
    props.push(...(propsByElement.get(eid) ?? []));

    metadata.set(String(eid), {
      id: String(eid),
      name,
      category,
      ifcType: typeNameById.get(eid),
      bbox: { min: [min.x, min.y, min.z], max: [max.x, max.y, max.z] },
      properties: props,
    });
  }

  const tree = buildSpatialTree(api, W, modelID, { categoryById, metadata, units });

  return { root, tree, metadata, units };
}

// ── property sets & quantities ──────────────────────────────────────────────

function extractProperties(api: IfcApi, W: IfcModule, modelID: number): Map<number, PropertyEntry[]> {
  const out = new Map<number, PropertyEntry[]>();
  const defCache = new Map<number, PropertyEntry[]>();

  let rels;
  try {
    rels = api.GetLineIDsWithType(modelID, W.IFCRELDEFINESBYPROPERTIES);
  } catch {
    return out;
  }

  const resolveDef = (defId: number): PropertyEntry[] => {
    if (defCache.has(defId)) return defCache.get(defId)!;
    const entries: PropertyEntry[] = [];
    try {
      const def = api.GetLine(modelID, defId);
      const group = (def.Name?.value as string) || "Properties";
      if (def.HasProperties) {
        for (const p of def.HasProperties) {
          const prop = api.GetLine(modelID, p.value);
          const name = prop.Name?.value as string;
          const val = prop.NominalValue?.value;
          if (name != null && val != null && val !== "") entries.push({ name, value: String(val), group });
        }
      } else if (def.Quantities) {
        for (const q of def.Quantities) {
          const quant = api.GetLine(modelID, q.value);
          const name = quant.Name?.value as string;
          const val =
            quant.AreaValue?.value ?? quant.VolumeValue?.value ?? quant.LengthValue?.value ?? quant.CountValue?.value ?? quant.WeightValue?.value;
          const unit = quant.AreaValue ? " m²" : quant.VolumeValue ? " m³" : quant.LengthValue ? " m" : "";
          if (name != null && val != null) entries.push({ name, value: `${Number(val).toFixed(2)}${unit}`, group: "Quantities" });
        }
      }
    } catch {
      /* skip malformed definition */
    }
    defCache.set(defId, entries);
    return entries;
  };

  for (let i = 0; i < rels.size(); i++) {
    try {
      const rel = api.GetLine(modelID, rels.get(i));
      const defId = ref(rel.RelatingPropertyDefinition);
      if (defId == null) continue;
      const entries = resolveDef(defId);
      if (entries.length === 0) continue;
      for (const o of rel.RelatedObjects ?? []) {
        const oid = ref(o);
        if (oid == null) continue;
        const list = out.get(oid) ?? [];
        list.push(...entries);
        out.set(oid, list);
      }
    } catch {
      /* skip */
    }
  }
  return out;
}

// ── spatial structure ───────────────────────────────────────────────────────

interface TreeCtx {
  categoryById: Map<number, ElementCategory>;
  metadata: Map<string, ObjectMetadata>;
  units: UnitInfo;
}

function buildSpatialTree(api: IfcApi, W: IfcModule, modelID: number, ctx: TreeCtx): BuildingNode {
  const aggregates = relationMap(api, W, modelID, W.IFCRELAGGREGATES, "RelatingObject", "RelatedObjects");
  const contains = relationMap(api, W, modelID, W.IFCRELCONTAINEDINSPATIALSTRUCTURE, "RelatingStructure", "RelatedElements");

  const name = (id: number, fallback: string) => {
    const md = ctx.metadata.get(String(id));
    if (md) return md.name;
    const line = safeLine(api, modelID, id);
    return (line?.Name?.value as string) || (line?.LongName?.value as string) || fallback;
  };
  const isSpace = (id: number) => ctx.categoryById.get(id) === "Space";

  const elementNode = (id: number): BuildingNode => ({
    id: String(id),
    name: name(id, `#${id}`),
    kind: "element",
    category: ctx.categoryById.get(id) ?? "Other",
    children: [],
    objectIds: [String(id)],
  });

  const categoryGroups = (ids: number[]): BuildingNode[] => {
    const byCat = new Map<ElementCategory, number[]>();
    for (const id of ids) {
      if (isSpace(id)) continue;
      if (!ctx.metadata.has(String(id))) continue; // only elements with geometry
      const cat = ctx.categoryById.get(id) ?? "Other";
      (byCat.get(cat) ?? byCat.set(cat, []).get(cat)!).push(id);
    }
    return [...byCat.entries()]
      .sort((a, b) => a[0].localeCompare(b[0]))
      .map(([cat, list]) => ({
        id: `cat-${cat}-${list[0]}`,
        name: `${cat}s`,
        kind: "category" as const,
        category: cat,
        children: list.map(elementNode),
        objectIds: list.map(String),
      }));
  };

  const spaceNode = (id: number): BuildingNode => {
    const elems = contains.get(id) ?? [];
    const children = categoryGroups(elems);
    return {
      id: String(id),
      name: name(id, "Space"),
      kind: "space",
      category: "Space",
      children,
      objectIds: dedupe([String(id), ...children.flatMap((c) => c.objectIds)]),
    };
  };

  const storeyNode = (id: number): BuildingNode => {
    const line = safeLine(api, modelID, id);
    const elevation = line?.Elevation?.value != null ? Number(line.Elevation.value) * ctx.units.toMetres : undefined;
    const directContained = contains.get(id) ?? [];
    const aggregated = aggregates.get(id) ?? [];
    const spaces = dedupe([...directContained, ...aggregated]).filter(isSpace);
    const elements = directContained.filter((e) => !isSpace(e));
    const children = [...spaces.map(spaceNode), ...categoryGroups(elements)];
    return {
      id: String(id),
      name: name(id, "Storey"),
      kind: "storey",
      elevation,
      children,
      objectIds: dedupe(children.flatMap((c) => c.objectIds)),
    };
  };

  const childrenOfKind = (id: number, kind: BuildingNode["kind"], builder: (cid: number) => BuildingNode) =>
    (aggregates.get(id) ?? []).map(builder);

  // project → site(s) → building(s) → storey(s)
  const projects = safeIds(api, modelID, W.IFCPROJECT);
  const projectId = projects[0];
  if (projectId == null) {
    // Degenerate file with no project: present a flat tree of elements.
    const all = [...ctx.metadata.keys()].map(Number);
    return { id: "root", name: "Model", kind: "project", children: categoryGroups(all), objectIds: all.map(String) };
  }

  const sites = aggregates.get(projectId) ?? [];
  const storeyNodes: BuildingNode[] = [];
  for (const site of sites) {
    for (const building of aggregates.get(site) ?? []) {
      for (const storey of aggregates.get(building) ?? []) storeyNodes.push(storeyNode(storey));
    }
  }
  // Fallback: storeys directly under building/project.
  if (storeyNodes.length === 0) {
    for (const s of safeIds(api, modelID, W.IFCBUILDINGSTOREY)) storeyNodes.push(storeyNode(s));
  }
  storeyNodes.sort((a, b) => (a.elevation ?? 0) - (b.elevation ?? 0));
  void childrenOfKind;

  return {
    id: String(projectId),
    name: name(projectId, "Project"),
    kind: "project",
    children: storeyNodes,
    objectIds: dedupe(storeyNodes.flatMap((s) => s.objectIds)),
  };
}

function relationMap(api: IfcApi, W: IfcModule, modelID: number, type: number, fromKey: string, toKey: string) {
  const map = new Map<number, number[]>();
  let ids;
  try {
    ids = api.GetLineIDsWithType(modelID, type);
  } catch {
    return map;
  }
  for (let i = 0; i < ids.size(); i++) {
    try {
      const rel = api.GetLine(modelID, ids.get(i));
      const from = ref(rel[fromKey]);
      if (from == null) continue;
      const to: number[] = (rel[toKey] ?? []).map((h: any) => ref(h)).filter((x: number | null): x is number => x != null);
      map.set(from, [...(map.get(from) ?? []), ...to]);
    } catch {
      /* skip */
    }
  }
  return map;
}

function safeLine(api: IfcApi, modelID: number, id: number): any {
  try {
    return api.GetLine(modelID, id);
  } catch {
    return null;
  }
}
function safeIds(api: IfcApi, modelID: number, type: number): number[] {
  try {
    const v = api.GetLineIDsWithType(modelID, type);
    return Array.from({ length: v.size() }, (_, i) => v.get(i));
  } catch {
    return [];
  }
}
const dedupe = <T,>(arr: T[]) => [...new Set(arr)];
