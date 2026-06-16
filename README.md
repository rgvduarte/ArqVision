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

### Implemented in this slice

| Area | Status |
| --- | --- |
| Premium marketing site (Apple Vision Pro / Linear-inspired) | ✅ |
| Studio dashboard with project grid & stats | ✅ |
| Upload flow with simulated background processing pipeline | ✅ |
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
├── app/                    # routes (landing, dashboard, viewer)
│   ├── page.tsx            # marketing site
│   ├── dashboard/          # studio: projects, analytics, team
│   └── viewer/[id]/        # the immersive viewer
├── components/
│   ├── site/               # marketing components
│   ├── app/                # dashboard shell, project card, upload modal
│   ├── viewer/             # Scene, BuildingModel, CameraRig, overlay UI
│   └── ui/                 # icons, logo
└── lib/
    ├── building.ts         # declarative building layout (single source of truth)
    ├── geometry.ts         # layout → Three.js box specs (walls, doors, slabs…)
    ├── lighting.ts         # lighting presets
    ├── mock-data.ts        # projects, BIM objects, materials, staging
    ├── types.ts            # domain model (mirrors the future API/DB schema)
    └── viewer-store.ts     # Zustand viewer state
```
