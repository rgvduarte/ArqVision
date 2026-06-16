// Processing Service — orchestrator
//
// Wires the stages together: upload → load → normalize → analyze (building
// intelligence) → navigation → optimize → ready. Emits progress throughout and
// hands the finished IngestedModel to the Model Service. In production each stage
// is a step in an ECS/Lambda job; the orchestration contract stays identical.

import { loadFBX, loadGLTF, loadOBJ, loadSTL } from "../loaders/generic";
import { loadIFC } from "../loaders/ifc";
import { readAsArrayBuffer, readAsText, validateUpload } from "../upload-service";
import type {
  BuildingNode,
  IngestedModel,
  LoadResult,
  ObjectMetadata,
  ProcessingProgress,
} from "../types";
import { analyzeGeneric } from "./analyze";
import { generateNavigation } from "./navigation";
import { normalize } from "./normalize";
import { optimize } from "./optimize";

export class ConversionRequiredError extends Error {}

type ProgressFn = (p: ProcessingProgress) => void;

export async function processModel(file: File, onProgress: ProgressFn = () => {}): Promise<IngestedModel> {
  const t0 = Date.now();
  const desc = validateUpload(file);

  if (!desc.browserNative) {
    throw new ConversionRequiredError(
      `${desc.format.toUpperCase()} files are converted server-side before viewing. ` +
        `For an instant browser walkthrough, export your SketchUp model as IFC, glTF/GLB or FBX and upload that.`,
    );
  }

  onProgress({ stage: "uploading", pct: 6, message: "Securing upload" });

  // ── Load ──
  onProgress({ stage: "loading", pct: 18, message: `Parsing ${desc.format.toUpperCase()} geometry` });
  let loaded: LoadResult;
  switch (desc.format) {
    case "ifc":
      loaded = await loadIFC(await readAsArrayBuffer(file));
      break;
    case "glb":
    case "gltf":
      loaded = await loadGLTF(await readAsArrayBuffer(file));
      break;
    case "fbx":
      loaded = loadFBX(await readAsArrayBuffer(file));
      break;
    case "obj":
      loaded = loadOBJ(await readAsText(file));
      break;
    case "stl":
      loaded = loadSTL(await readAsArrayBuffer(file));
      break;
    default:
      throw new Error(`No loader for ${desc.format}`);
  }
  const root = loaded.root;
  root.name = file.name;

  // ── Normalize (units, scale, center, bounds) ──
  onProgress({ stage: "normalizing", pct: 48, message: "Detecting units & centering model" });
  const { units, bbox } = normalize(root, loaded.units);

  // ── Building intelligence ──
  onProgress({ stage: "analyzing", pct: 64, message: "Identifying floors, rooms & elements" });
  let tree: BuildingNode;
  let metadata: Map<string, ObjectMetadata>;
  if (loaded.tree && loaded.metadata && loaded.metadata.size > 0) {
    tree = loaded.tree; // IFC: real spatial structure
    metadata = loaded.metadata;
  } else {
    const analyzed = analyzeGeneric(root, file.name.replace(/\.[^.]+$/, ""));
    tree = analyzed.tree;
    metadata = analyzed.metadata;
  }

  // ── Navigation + colliders ──
  onProgress({ stage: "navigation", pct: 80, message: "Generating walkable navigation mesh" });
  const { nav, colliders } = generateNavigation(root, bbox);

  // ── Optimize ──
  onProgress({ stage: "optimizing", pct: 92, message: "Welding, instancing & compressing" });
  const stats = optimize(root, { objects: metadata.size, colliders: colliders.length });
  stats.durationMs = Date.now() - t0;

  const model: IngestedModel = {
    id: makeId(file.name),
    name: file.name.replace(/\.[^.]+$/, ""),
    format: desc.format,
    fileSize: desc.size,
    createdAt: Date.now(),
    root,
    tree,
    metadata,
    units,
    bbox,
    nav,
    stats,
  };

  onProgress({ stage: "ready", pct: 100, message: "Ready to explore" });
  return model;
}

function makeId(fileName: string): string {
  const slug = fileName
    .replace(/\.[^.]+$/, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "")
    .slice(0, 40);
  return `${slug || "model"}-${Date.now().toString(36)}`;
}
