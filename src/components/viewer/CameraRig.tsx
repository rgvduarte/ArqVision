"use client";

import { useEffect, useRef } from "react";
import { useThree, useFrame } from "@react-three/fiber";
import { OrbitControls } from "@react-three/drei";
import * as THREE from "three";
import { useViewer } from "@/lib/viewer-store";

export function CameraRig() {
  const controls = useRef<any>(null);
  const { camera } = useThree();
  const navMode = useViewer((s) => s.navMode);
  const flyTarget = useViewer((s) => s.flyTarget);
  const clearFly = useViewer((s) => s.clearFly);

  const desiredPos = useRef(new THREE.Vector3());
  const desiredTarget = useRef(new THREE.Vector3());
  const flying = useRef(false);

  useEffect(() => {
    if (!flyTarget || !controls.current) return;
    const t = new THREE.Vector3(...flyTarget);
    desiredTarget.current.copy(t);
    const offset =
      navMode === "walk"
        ? new THREE.Vector3(2.6, 0.1, 2.6)
        : new THREE.Vector3(11, 8, 11);
    desiredPos.current.copy(t).add(offset);
    flying.current = true;
  }, [flyTarget, navMode]);

  useFrame(() => {
    const c = controls.current;
    if (!c || !flying.current) return;
    camera.position.lerp(desiredPos.current, 0.12);
    c.target.lerp(desiredTarget.current, 0.12);
    c.update();
    if (camera.position.distanceTo(desiredPos.current) < 0.15) {
      flying.current = false;
      clearFly();
    }
  });

  const walk = navMode === "walk";

  return (
    <OrbitControls
      ref={controls}
      makeDefault
      enableDamping
      dampingFactor={0.08}
      minDistance={walk ? 0.5 : 4}
      maxDistance={60}
      maxPolarAngle={walk ? Math.PI * 0.52 : Math.PI * 0.495}
      // Keep the camera above the ground plane.
      target={[0, 1.4, 0]}
    />
  );
}
