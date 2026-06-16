// Model Service
// ─────────────
// Owns processed models after ingestion and serves them to the Viewer Service.
// Today this is an in-memory client-side registry (survives client navigation
// within a session). In production it becomes the NestJS Model API backed by
// PostgreSQL (metadata + tree) and S3 (optimized GLB + textures), with the viewer
// streaming geometry on demand. The public surface below is intentionally the
// shape that API will expose.

import type { IngestedModel } from "./types";

const registry = new Map<string, IngestedModel>();
let lastId: string | null = null;

export const ModelService = {
  save(model: IngestedModel): IngestedModel {
    registry.set(model.id, model);
    lastId = model.id;
    return model;
  },
  get(id: string): IngestedModel | undefined {
    return registry.get(id);
  },
  /** Most recently ingested model — used to hand off from upload to viewer. */
  latest(): IngestedModel | undefined {
    return lastId ? registry.get(lastId) : undefined;
  },
  list(): IngestedModel[] {
    return [...registry.values()].sort((a, b) => b.createdAt - a.createdAt);
  },
  remove(id: string): void {
    registry.delete(id);
    if (lastId === id) lastId = null;
  },
  has(id: string): boolean {
    return registry.has(id);
  },
};
