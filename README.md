<div align="center">

# ArqVision Cloud

**The easiest way to turn architectural & BIM models into immersive experiences.**

Upload a model → process it → explore it in the browser, on mobile, or in Meta Quest 3 VR.

</div>

---

## What this repository contains

This is the **ArqVision Cloud** web application — the browser-based studio that is the
heart of the ArqVision ecosystem. It is a fully runnable **Next.js + TypeScript +
React Three Fiber** app with a premium, real-time 3D building viewer.

To make the experience explorable out of the box (no AWS, no headset, no sample
file required) the viewer **procedurally generates a real, walkable two-storey
building** from a declarative layout. The exact same pipeline will later be fed by
geometry produced by the AI processing engine from uploaded IFC / RVT / SKP files.

### Real model ingestion (no procedural demo)

You can upload a **real** architectural model and walk through it immediately — see
[`docs/INGESTION.md`](./docs/INGESTION.md) for the full technical architecture.

| Capability | Status |
| --- | --- |
| Real file import — **IFC**, GLB, GLTF, FBX, OBJ, STL (in browser) | ✅ |
| IFC parsing + **BIM metadata** (property sets, quantities) via web-ifc WASM | ✅ |
| Geometry processing — units, scale, centering, bounds, colliders, **nav mesh** | ✅ |
| Building intelligence — real IFC spatial tree (storeys → spaces → elements) | ✅ |
| Building intelligence — inferred tree for non-semantic formats | ✅ |
| **First-person walkthrough generated from the uploaded geometry** | ✅ |
| Performance pass — vertex welding, instancing, texture downscaling + stats | ✅ |
| SketchUp `.skp` — detected, routed to server-side conversion (honest stub) | ⚙️ |

> **Try it:** Dashboard → New project → **"Try a sample IFC model"** (a real Revit
> export is bundled), or drop your own `.ifc` / `.glb` / `.fbx` / `.obj`.

### Studio & viewer

| Area | Status |
| --- | --- |
| Premium marketing site (Apple Vision Pro / Linear-inspired) | ✅ |
| Studio dashboard with project grid & stats | ✅ |
| Real upload → process → explore flow with live progress | ✅ |
| Real-time 3D browser viewer (no plugins) | ✅ |
| Orbit + walkthrough navigation, camera fly-to | ✅ |
| Floor selector · room jump · mini-map | ✅ |
| Measurement tool (distance) | ✅ |
| Section / cut-plane tool | ✅ |
| BIM object inspector (click any element) | ✅ |
| Material configurator (flooring / walls / kitchen) | ✅ |
| Lighting presets (morning / afternoon / sunset / night) | ✅ |
| Virtual staging presets | ✅ |
| Real-estate presentation mode | ✅ |
| Analytics & team management views | ✅ |
| Fullscreen mode | ✅ |

See [`ARCHITECTURE.md`](./ARCHITECTURE.md) for how this maps to the full ecosystem
(ArqVision VR, ArqVision API, the AI processing engine, billing, collaboration) and
the roadmap to production.

---

## Getting started

```bash
npm install
npm run dev       # http://localhost:3000
```

Other scripts:

```bash
npm run build     # production build
npm run start     # serve the production build
npm run typecheck # tsc --noEmit
npm run lint      # next lint
```

### Try it

1. Open **http://localhost:3000** — the landing page.
2. Click **Open the Studio** → the dashboard.
3. Click **New project**, drop any file → watch the processing pipeline → land in the viewer.
4. Or jump straight in: **http://localhost:3000/viewer/villa-aurora**

In the viewer:
- **Left toolbar** — switch between Orbit / Walk, or activate Measure / Section.
- **Right dock** — Lighting, Materials and Staging panels.
- **Bottom-left** — pick a floor, then jump straight into any room.
- **Click an element** (wall, slab, window, door) to open the **BIM inspector**.
- **Measure**: activate the tool, click two points.
- **Section**: activate the tool, drag the slider for a live cut.
- **Real estate** (top-right) — the sales-presentation mode.

---

## Tech stack

- **Next.js 14** (App Router) · **React 18** · **TypeScript**
- **TailwindCSS** — design system & glassmorphism
- **Three.js** · **React Three Fiber** · **@react-three/drei** — real-time 3D
- **Zustand** — viewer state

## Project structure

```
src/
├── app/                    # routes
│   ├── page.tsx            # marketing site
│   ├── dashboard/          # studio: projects, analytics, team
│   ├── viewer/[id]/        # demo viewer (procedural showcase building)
│   └── explore/[modelId]/  # real ingested-model viewer
├── components/
│   ├── site/ app/ ui/      # marketing, dashboard shell + upload, icons
│   ├── viewer/             # demo Scene, BuildingModel, overlay UI
│   └── explore/            # RealScene, Walkthrough (first person), overlay
└── lib/
    ├── ingestion/          # ◀ the model ingestion pipeline (4 services)
    │   ├── upload-service.ts        # validate + detect format
    │   ├── loaders/                 # ifc (web-ifc) · generic (gltf/obj/fbx/stl)
    │   ├── processing/              # normalize · analyze · navigation · optimize · pipeline
    │   ├── model-service.ts         # processed-model registry
    │   └── types.ts                 # ingestion contracts (API/DB-ready)
    ├── explore-store.ts    # Zustand state for the real viewer
    ├── building.ts · geometry.ts · lighting.ts · mock-data.ts  # demo viewer
    └── viewer-store.ts · types.ts
```

WASM: `scripts/copy-wasm.mjs` copies `web-ifc.wasm` into `public/wasm/` on
install/build so the browser IFC parser can fetch it at runtime.
