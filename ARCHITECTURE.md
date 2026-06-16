# ArqVision — Architecture & Roadmap

This document describes the full ArqVision product vision and how the code in this
repository (the **ArqVision Cloud** web app) fits into it, plus the path to a
production, commercially-viable SaaS.

## 1. The ecosystem

ArqVision is three products built on **one shared building model**:

| Product | Surface | This repo |
| --- | --- | --- |
| **ArqVision Cloud** | Browser SaaS — upload, process, configure, share | ✅ implemented (web app) |
| **ArqVision VR** | Native Meta Quest 3 app (Unity + OpenXR) | 🔭 roadmap |
| **ArqVision API** | REST + GraphQL for BIM/ERP/Buildity AI integration | 🔭 roadmap |

The non-negotiable promise: **upload → process → explore in under 5 minutes**, with
zero technical knowledge required.

## 2. The shared building model

Everything downstream depends on a clean, semantic model of the building. In this
repo that model is expressed by [`src/lib/types.ts`](./src/lib/types.ts):

```
Project
 ├─ Floor[]            (level, elevation)
 │   └─ Room[]         (name, area, camera focus)
 ├─ BimObject[]        (category, room, parametric properties)
 ├─ realEstate         (description, area, beds/baths, price)
 └─ analytics
```

This is intentionally the same shape the production **PostgreSQL schema** and the
**REST/GraphQL API** will expose — so the web viewer, the VR client and Buildity AI
all consume identical data.

For the demo, [`building.ts`](./src/lib/building.ts) declares a building and
[`geometry.ts`](./src/lib/geometry.ts) compiles it into Three.js geometry (walls
with real door openings, slabs, windows, furniture). In production this geometry
arrives from the **AI processing engine**.

## 3. Web app architecture (implemented)

```
Next.js App Router (RSC) ── TailwindCSS design system
        │
        ├─ Marketing site            (static)
        ├─ Studio dashboard          (projects / analytics / team)
        ├─ Upload pipeline UI         (simulated stages)
        └─ Viewer  ── React Three Fiber Canvas (client-only)
                       ├─ BuildingModel   (geometry + materials + clipping + picking)
                       ├─ CameraRig       (OrbitControls + fly-to + walk/orbit modes)
                       ├─ MeasureOverlay  (distance measurement)
                       └─ ViewerOverlay   (toolbar, floor/room nav, configurators, BIM inspector)
                              ▲
                              └─ Zustand store (viewer-store.ts) shared canvas↔UI state
```

Design language: minimal, premium, architectural — glassmorphism, large spacing,
soft shadows, dark mode (Apple Vision Pro / Linear / Matterport references).

## 4. Production architecture (roadmap)

```
                         ┌──────────────────────────────┐
   Browser / Mobile ───▶ │  Next.js (Vercel/AWS)         │
   Meta Quest (Unity) ─▶ │  ArqVision Cloud + API GW     │
                         └───────────────┬──────────────┘
                                         │  REST + GraphQL
                         ┌───────────────▼──────────────┐
                         │  NestJS API (ECS)             │
                         │  Auth · Projects · BIM · RBAC │
                         └───┬───────────┬───────────┬───┘
                             │           │           │
                  ┌──────────▼──┐  ┌─────▼─────┐ ┌───▼──────────┐
                  │ PostgreSQL  │  │  AWS S3   │ │ Processing    │
                  │ (RDS)       │  │ (signed)  │ │ Lambda + ECS  │
                  └─────────────┘  └───────────┘ └───┬──────────┘
                                                     │
                              IFC/RVT/SKP/FBX… ──────▶ AI engine:
                              parse → classify (walls, slabs, doors,
                              windows, rooms) → optimize (decimate, LOD,
                              instancing, texture compression) → GLB + metadata
```

### Processing & optimization engine
Parse → semantic detection (walls, slabs, floors, roofs, doors, windows, furniture,
rooms, stairs, structure) → room hierarchy → mesh optimization (polygon reduction,
LOD generation, occlusion culling, instancing, texture compression, material
merging). Target output: **Meta Quest 3-ready GLB** while preserving visual quality.
The UI for this pipeline already exists in [`UploadModal`](./src/components/app/UploadModal.tsx).

### Auth, billing, security
- **Clerk/Auth0** authentication; RBAC roles **Owner / Admin / Editor / Viewer**.
- **Stripe** plans: Starter (5 projects / 2 GB) · Professional (50 / 100 GB) · Enterprise (unlimited).
- Signed S3 URLs, encryption at rest & in transit, enterprise-grade security.

### Real-time & collaboration
WebSockets + WebRTC for multiplayer presence, voice chat, shared pointers,
annotations and guided tours.

## 5. ArqVision VR (roadmap)
Unity + OpenXR for Meta Quest 3. Cloud sync of the same projects. Locomotion:
teleport, smooth, room-scale, fly. Controller pointing/selection/grab. Mixed reality
via passthrough — **Tabletop** (scale maquette) and **Site Review** (full-scale).
Performance target: 72 FPS minimum, 90 FPS preferred.

## 6. Future integrations
The API layer is designed so **Buildity AI**, Buildity ERP, cost estimation,
scheduling, procurement and facility-management platforms can consume the BIM
object database. Every BIM object already carries the parametric properties these
systems need (dimensions, material, volume, area, fire rating, manufacturer, cost).

## 7. Performance targets
- Browser: **60 FPS** minimum.
- Meta Quest: **72 FPS** minimum / **90 FPS** preferred.
- Loading: **under 10 seconds** wherever possible (LODs + streaming + compression).
