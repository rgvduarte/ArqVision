"use client";

import { Suspense, useMemo } from "react";
import { Canvas } from "@react-three/fiber";
import { ContactShadows } from "@react-three/drei";
import * as THREE from "three";
import { BuildingModel } from "./BuildingModel";
import { CameraRig } from "./CameraRig";
import { MeasureOverlay } from "./MeasureOverlay";
import { LIGHTING } from "@/lib/lighting";
import { useViewer } from "@/lib/viewer-store";

export function Scene() {
  const lighting = useViewer((s) => s.lighting);
  const sectionEnabled = useViewer((s) => s.sectionEnabled);
  const sectionHeight = useViewer((s) => s.sectionHeight);
  const cfg = LIGHTING[lighting];

  const clippingPlanes = useMemo(
    () => (sectionEnabled ? [new THREE.Plane(new THREE.Vector3(0, -1, 0), sectionHeight)] : []),
    [sectionEnabled, sectionHeight],
  );

  return (
    <Canvas
      shadows
      dpr={[1, 2]}
      camera={{ position: [14, 11, 16], fov: 45, near: 0.1, far: 200 }}
      gl={{ antialias: true, powerPreference: "high-performance" }}
      onCreated={({ gl, scene }) => {
        gl.localClippingEnabled = true;
        gl.toneMapping = THREE.ACESFilmicToneMapping;
        scene.background = new THREE.Color(cfg.background);
        scene.fog = new THREE.Fog(cfg.fog, 40, 110);
      }}
    >
      <SceneEnvironment />
      <Suspense fallback={null}>
        <BuildingModel clippingPlanes={clippingPlanes} />
      </Suspense>
      <MeasureOverlay />

      {/* Ground */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.12, 0]} receiveShadow>
        <planeGeometry args={[200, 200]} />
        <meshStandardMaterial color="#0b0d14" roughness={1} metalness={0} />
      </mesh>
      <ContactShadows position={[0, -0.1, 0]} opacity={0.45} scale={40} blur={2.4} far={12} />

      <CameraRig />
    </Canvas>
  );
}

function SceneEnvironment() {
  const lighting = useViewer((s) => s.lighting);
  const cfg = LIGHTING[lighting];
  return (
    <>
      <color attach="background" args={[cfg.background]} />
      <fog attach="fog" args={[cfg.fog, 45, 120]} />
      <ambientLight color={cfg.ambient.color} intensity={cfg.ambient.intensity} />
      <hemisphereLight color={cfg.hemi.sky} groundColor={cfg.hemi.ground} intensity={cfg.hemi.intensity} />
      <directionalLight
        color={cfg.sun.color}
        intensity={cfg.sun.intensity}
        position={cfg.sun.position}
        castShadow
        shadow-mapSize={[2048, 2048]}
        shadow-camera-near={1}
        shadow-camera-far={80}
        shadow-camera-left={-24}
        shadow-camera-right={24}
        shadow-camera-top={24}
        shadow-camera-bottom={-24}
        shadow-bias={-0.0004}
      />
    </>
  );
}
