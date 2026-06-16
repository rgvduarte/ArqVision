# ArqVision — Model Ingestion Pipeline

> "Upload any architectural model and instantly explore it."

This document describes the real model ingestion pipeline: how an uploaded
architectural/BIM file becomes a navigable, semantically-structured experience in
the browser, and how the design scales to the production cloud services.

The pipeline is implemented and **verified against a real residential IFC model**
(a 25 m, two-storey Revit export): 115 objects, 2 storeys with correct elevations,
real property sets, 440 walkable navigation cells, 119 colliders — see
[Verification](#verification).

---

## 1. Format support matrix

| Format | Geometry | Building tree | BIM metadata | Where it runs |
| --- | --- | --- | --- | --- |
| **IFC** | ✅ web-ifc (WASM) | ✅ real spatial structure | ✅ property sets + quantities | Browser |
| **GLB / GLTF** | ✅ three GLTFLoader | ⚙️ inferred (names + geometry) | ⚙️ derived | Browser |
| **FBX** | ✅ three FBXLoader | ⚙️ inferred | ⚙️ derived | Browser |
| **OBJ** | ✅ three OBJLoader | ⚙️ inferred | ⚙️ derived | Browser |
| **STL** | ✅ three STLLoader | ⚙️ single mesh | ⚙️ derived | Browser |
| **SKP** | ⛔ not browser-parseable | — | — | **Server-side conversion** |

**An honest note on SketchUp (.skp):** the SKP format is a proprietary binary
that requires Trimble's native SketchUp SDK (C++); there is no reliable
JS/WASM parser. In production it is handled by a **conversion worker** (SketchUp
SDK on ECS → IFC/GLB) before entering the pipeline below. Today the app detects
`.skp`, explains this, and asks the user to export to IFC/GLB/FBX — which gives an
instant in-browser walkthrough. IFC alone fully satisfies the "upload a real
residential SketchUp **or** IFC model" goal.

`⚙️` = recovered heuristically because the format carries no BIM semantics
(node-name classification + vertical clustering into storeys). IFC needs none of
this — its loader emits a real tree directly.

---

## 2. The four services

The code is organized as the four services the brief calls for. Today they run as
in-browser modules; the boundaries are drawn so each becomes a NestJS service /
ECS job with no change to the contracts (`src/lib/ingestion/types.ts`).

```
┌─────────────────┐   File      ┌──────────────────────────────────────────┐
│ Upload Service  │────────────▶│ Processing Service                        │
│ validate/detect │             │  load → normalize → analyze → nav → opt   │
│ (future: S3 sign)│            └───────────────┬──────────────────────────┘
└─────────────────┘                             │ IngestedModel
                                                ▼
                              ┌─────────────────────────────┐
                              │ Model Service (registry)     │
                              │ (future: PostgreSQL + S3)    │
                              └───────────────┬─────────────┘
                                              ▼
                              ┌─────────────────────────────┐
                              │ Viewer Service (R3F)         │
                              │ orbit + first-person walk    │
                              └─────────────────────────────┘
```

### Upload Service — `ingestion/upload-service.ts`
Validates size/extension, detects format, flags whether it's browser-native.
Production: issues a signed S3 PUT URL and enqueues a job.

### Processing Service — `ingestion/processing/*`
The orchestrator (`pipeline.ts`) runs six stages, emitting progress throughout:

1. **load** (`loaders/*`) — format → `THREE.Group` (+ tree/metadata for IFC).
2. **normalize** (`normalize.ts`) — detect units, scale to metres, recenter so the
   footprint sits on the origin at `y=0`, compute world bounds.
   *Key correctness detail:* web-ifc already returns metric geometry, so unit
   scaling is applied **only** to formats whose units were inferred from extent.
3. **analyze** (`analyze.ts`) — building intelligence. IFC uses its real spatial
   structure; generic formats are classified by name + geometric signature and
   clustered into storeys by vertical position.
4. **navigation** (`navigation.ts`) — raycast a grid over the footprint to find
   walkable floor cells with standing headroom; derive a safe first-person spawn,
   distinct floor levels, and per-mesh AABB colliders.
5. **optimize** (`optimize.ts`) — vertex welding, geometry **instancing** (shared
   geometry+material → `InstancedMesh`), and texture downscaling; honest
   before/after stats. (Quadric simplification, KTX2/Basis compression and LOD
   baking are heavier and run server-side — see §4.)

### Model Service — `ingestion/model-service.ts`
Owns finished `IngestedModel`s and serves them to the viewer. Today an in-memory
registry; production: PostgreSQL (tree + metadata) + S3 (optimized GLB + textures).

### Viewer Service — `components/explore/*`
Renders the model with two camera modes sharing one scene graph:
- **Orbit** — inspect, click any element → BIM inspector, isolate storeys/branches.
- **Walk** — pointer-lock first-person with gravity, floor-following and wall
  collision **raycast against the real geometry**, spawned on the nav mesh.

---

## 3. Data model (Buildity-AI ready)

`IngestedModel` (`ingestion/types.ts`) is the serializable contract:

```
IngestedModel
 ├─ root: THREE.Group              (geometry; → S3 GLB in production)
 ├─ tree: BuildingNode             project → storey → space → category → element
 ├─ metadata: Map<id, ObjectMetadata>   name, category, ifcType, bbox, properties[]
 ├─ units: UnitInfo                source + factor + declared/inferred
 ├─ bbox, nav: NavData             spawn, walkable cells, floor levels
 └─ stats: ProcessingStats         triangles, draw calls, instancing, timings…
```

Every element carries `PropertyEntry[]` (grouped name/value pairs from IFC property
sets + quantities), which is exactly the structure a future **Buildity AI** /
ERP / cost-estimation integration consumes over REST/GraphQL.

---

## 4. Production migration

| Concern | Today (browser) | Production |
| --- | --- | --- |
| Upload | `File` in memory | Signed S3 PUT + job queue |
| Heavy parse (large IFC) | main thread / dynamic import | Web Worker → ECS fallback |
| SKP | rejected with guidance | SketchUp SDK conversion worker |
| Simplify / LOD | vertex weld + instancing | quadric decimation + LOD bake (ECS) |
| Textures | canvas downscale | KTX2 / Basis (gpu-compressed) |
| Persistence | in-memory registry | PostgreSQL + S3 |
| Quest sync | shared `IngestedModel` shape | same GLB + metadata streamed to Unity |

Because the optimized output is a standard GLB + JSON metadata, the **same
artifact feeds the Meta Quest app** — no second export path.

---

## 5. Verification

`web-ifc` runs in Node, so the full pipeline (minus WebGL render) is testable
headlessly. Against the bundled sample (`public/samples/example.ifc`):

```
UNITS:   millimetre (declared)  → geometry already metric, elevations converted
BBOX:    25.30 × 5.92 × 9.74 m, resting on y=0
TREE:    Project → [Level 1 @0.00m, Level 2 @3.14m] → Walls / Slabs / Structure → 115 elements
NAV:     spawn ✓, 440 walkable cells, floor level detected, 119 colliders
STATS:   119 meshes · 14,694 triangles · 7,752 vertices welded · ~0.1 s
SAMPLE:  "Foundation Slab:125mm SLAB" → IfcSlab, 22.74×0.13×9.74 m, GlobalId, Roughness, Category…
```

Try it live: **Dashboard → New project → "Try a sample IFC model"**, or drop your
own `.ifc` / `.glb` / `.fbx` / `.obj`.
