"use client";

import { useEffect, useMemo, useRef } from "react";
import { Canvas, useFrame, useThree, type ThreeEvent } from "@react-three/fiber";
import { OrbitControls, ContactShadows } from "@react-three/drei";
import * as THREE from "three";
import type { IngestedModel } from "@/lib/ingestion/types";
import { useExplore } from "@/lib/explore-store";
import { Walkthrough } from "./Walkthrough";

export function RealScene({ model }: { model: IngestedModel }) {
  const maxDim = Math.max(...model.bbox.size);
  const center = useMemo<[number, number, number]>(
    () => [
      (model.bbox.min[0] + model.bbox.max[0]) / 2,
      (model.bbox.min[1] + model.bbox.max[1]) / 2,
      (model.bbox.min[2] + model.bbox.max[2]) / 2,
    ],
    [model],
  );

  return (
    <Canvas
      shadows
      dpr={[1, 2]}
      camera={{ position: [maxDim * 0.8, maxDim * 0.7, maxDim * 0.9], fov: 50, near: 0.05, far: maxDim * 20 + 100 }}
      gl={{ antialias: true, powerPreference: "high-performance" }}
      onCreated={({ gl, scene }) => {
        gl.toneMapping = THREE.ACESFilmicToneMapping;
        scene.background = new THREE.Color("#aebfd4");
        scene.fog = new THREE.Fog("#aebfd4", maxDim * 4, maxDim * 12);
      }}
    >
      <Lights maxDim={maxDim} center={center} />
      <ModelContent model={model} />

      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.02, 0]} receiveShadow>
        <planeGeometry args={[maxDim * 12, maxDim * 12]} />
        <meshStandardMaterial color="#8e9bb0" roughness={1} />
      </mesh>
      <ContactShadows position={[0, 0, 0]} opacity={0.4} scale={maxDim * 3} blur={2.2} far={maxDim} />

      <Controls model={model} center={center} radius={maxDim * 0.75} />
    </Canvas>
  );
}

function Lights({ maxDim, center }: { maxDim: number; center: [number, number, number] }) {
  const d = maxDim;
  return (
    <>
      <ambientLight intensity={0.7} />
      <hemisphereLight color="#dCE6F5" groundColor="#6b7280" intensity={0.85} />
      <directionalLight
        intensity={2.6}
        color="#fff8ef"
        position={[center[0] + d, center[1] + d * 1.4, center[2] + d * 0.6]}
        castShadow
        shadow-mapSize={[2048, 2048]}
        shadow-camera-near={0.5}
        shadow-camera-far={d * 6}
        shadow-camera-left={-d}
        shadow-camera-right={d}
        shadow-camera-top={d}
        shadow-camera-bottom={-d}
        shadow-bias={-0.0005}
      />
    </>
  );
}

function ModelContent({ model }: { model: IngestedModel }) {
  const mode = useExplore((s) => s.mode);
  const select = useExplore((s) => s.select);
  const selectedId = useExplore((s) => s.selectedId);
  const isolate = useExplore((s) => s.isolate);

  // Apply storey/branch isolation by toggling object visibility.
  useEffect(() => {
    const allow = isolate ? new Set(isolate) : null;
    model.root.traverse((o) => {
      const mesh = o as THREE.Mesh & { isInstancedMesh?: boolean };
      if (!mesh.isMesh) return;
      if (!allow) {
        mesh.visible = true;
        return;
      }
      const ids: string[] = mesh.userData.instanceElementIds ?? [mesh.userData.elementId];
      mesh.visible = ids.some((id: string) => allow.has(id));
    });
  }, [isolate, model]);

  function handleClick(e: ThreeEvent<MouseEvent>) {
    if (mode === "walk") return;
    e.stopPropagation();
    const obj = e.object as THREE.Mesh;
    let id: string | undefined = obj.userData.elementId;
    if (e.instanceId != null && obj.userData.instanceElementIds) {
      id = obj.userData.instanceElementIds[e.instanceId];
    }
    if (id) select(id);
  }

  return (
    <group>
      <primitive object={model.root} onClick={handleClick} />
      {selectedId && <SelectionBox model={model} id={selectedId} />}
    </group>
  );
}

function SelectionBox({ model, id }: { model: IngestedModel; id: string }) {
  const md = model.metadata.get(id);
  const geo = useMemo(() => {
    if (!md) return null;
    const box = new THREE.Box3(
      new THREE.Vector3(...md.bbox.min),
      new THREE.Vector3(...md.bbox.max),
    );
    return new THREE.Box3Helper(box, new THREE.Color("#6d8cff"));
  }, [md]);
  if (!geo) return null;
  return <primitive object={geo} />;
}

function Controls({
  model,
  center,
  radius,
}: {
  model: IngestedModel;
  center: [number, number, number];
  radius: number;
}) {
  const mode = useExplore((s) => s.mode);
  if (mode === "walk") return <Walkthrough collidable={model.root} />;
  return <OrbitRig center={center} radius={radius} />;
}

function OrbitRig({ center, radius }: { center: [number, number, number]; radius: number }) {
  const controls = useRef<any>(null);
  const { camera } = useThree();
  const frameTarget = useExplore((s) => s.frameTarget);
  const frame = useExplore((s) => s.frame);
  const clearFrame = useExplore((s) => s.clearFrame);

  const desiredPos = useRef(new THREE.Vector3());
  const desiredTarget = useRef(new THREE.Vector3());
  const flying = useRef(false);
  const inited = useRef(false);

  // Initial frame of the whole model.
  useEffect(() => {
    if (!inited.current) {
      inited.current = true;
      frame(center, radius);
    }
  }, [center, radius, frame]);

  useEffect(() => {
    if (!frameTarget || !controls.current) return;
    const t = new THREE.Vector3(...frameTarget.center);
    desiredTarget.current.copy(t);
    const dist = Math.max(frameTarget.radius * 2.4, 2);
    const dir = new THREE.Vector3(1, 0.8, 1).normalize();
    desiredPos.current.copy(t).add(dir.multiplyScalar(dist));
    flying.current = true;
  }, [frameTarget]);

  useFrame(() => {
    const c = controls.current;
    if (!c || !flying.current) return;
    camera.position.lerp(desiredPos.current, 0.1);
    c.target.lerp(desiredTarget.current, 0.1);
    c.update();
    if (camera.position.distanceTo(desiredPos.current) < radius * 0.05 + 0.1) {
      flying.current = false;
      clearFrame();
    }
  });

  return <OrbitControls ref={controls} makeDefault enableDamping dampingFactor={0.08} minDistance={0.3} maxDistance={radius * 20} />;
}
