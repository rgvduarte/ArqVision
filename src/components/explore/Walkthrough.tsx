"use client";

import { useEffect, useMemo, useRef } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import { PointerLockControls } from "@react-three/drei";
import * as THREE from "three";
import { useExplore } from "@/lib/explore-store";

const EYE = 1.6;
const SPEED = 3.2; // m/s
const RUN = 6.0;
const COLLIDE_BUFFER = 0.35;

/**
 * First-person walkthrough generated directly from the uploaded geometry.
 * Floor following + wall collision are done by raycasting the real model, so it
 * works on any ingested model with no manual preparation.
 */
export function Walkthrough({ collidable }: { collidable: THREE.Object3D }) {
  const { camera } = useThree();
  const controls = useRef<any>(null);
  const spawn = useExplore((s) => s.walkSpawn);
  const clearSpawn = useExplore((s) => s.clearSpawn);

  const keys = useRef<Record<string, boolean>>({});
  const velocityY = useRef(0);
  const ray = useMemo(() => new THREE.Raycaster(), []);
  const down = useMemo(() => new THREE.Vector3(0, -1, 0), []);

  useEffect(() => {
    const dn = (e: KeyboardEvent) => (keys.current[e.code] = true);
    const up = (e: KeyboardEvent) => (keys.current[e.code] = false);
    window.addEventListener("keydown", dn);
    window.addEventListener("keyup", up);
    return () => {
      window.removeEventListener("keydown", dn);
      window.removeEventListener("keyup", up);
    };
  }, []);

  // Teleport to a requested spawn point.
  useEffect(() => {
    if (!spawn) return;
    camera.position.set(spawn[0], spawn[1], spawn[2]);
    velocityY.current = 0;
    clearSpawn();
  }, [spawn, camera, clearSpawn]);

  const forward = useMemo(() => new THREE.Vector3(), []);
  const right = useMemo(() => new THREE.Vector3(), []);
  const move = useMemo(() => new THREE.Vector3(), []);

  useFrame((_, rawDt) => {
    const dt = Math.min(rawDt, 0.05);
    const k = keys.current;
    const speed = (k["ShiftLeft"] || k["ShiftRight"] ? RUN : SPEED) * dt;

    // Horizontal movement relative to where we look (ignoring pitch).
    camera.getWorldDirection(forward);
    forward.y = 0;
    forward.normalize();
    right.crossVectors(forward, camera.up).normalize();

    move.set(0, 0, 0);
    if (k["KeyW"] || k["ArrowUp"]) move.add(forward);
    if (k["KeyS"] || k["ArrowDown"]) move.sub(forward);
    if (k["KeyD"] || k["ArrowRight"]) move.add(right);
    if (k["KeyA"] || k["ArrowLeft"]) move.sub(right);

    if (move.lengthSq() > 0) {
      move.normalize().multiplyScalar(speed);
      // Resolve each axis separately so we can slide along walls.
      stepAxis(move.x, 0, 0);
      stepAxis(0, 0, move.z);
    }

    // Gravity + floor following.
    velocityY.current -= 9.8 * dt;
    camera.position.y += velocityY.current * dt;

    ray.set(new THREE.Vector3(camera.position.x, camera.position.y + 2, camera.position.z), down);
    const hits = ray.intersectObject(collidable, true);
    if (hits.length) {
      const floorY = hits[0].point.y;
      const targetY = floorY + EYE;
      if (camera.position.y <= targetY) {
        camera.position.y = targetY;
        velocityY.current = 0;
      }
    }

    function stepAxis(dx: number, dy: number, dz: number) {
      const dir = move.clone().set(dx, dy, dz);
      const len = dir.length();
      if (len === 0) return;
      dir.normalize();
      ray.set(new THREE.Vector3(camera.position.x, camera.position.y, camera.position.z), dir);
      const hit = ray.intersectObject(collidable, true);
      if (hit.length && hit[0].distance < len + COLLIDE_BUFFER) return; // blocked
      camera.position.x += dx;
      camera.position.z += dz;
    }
  });

  return <PointerLockControls ref={controls} />;
}
