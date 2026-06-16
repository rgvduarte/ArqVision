"use client";

import { Html, Line } from "@react-three/drei";
import * as THREE from "three";
import { useViewer } from "@/lib/viewer-store";

export function MeasureOverlay() {
  const points = useViewer((s) => s.measurePoints);
  if (points.length === 0) return null;

  const a = points[0].point;
  const b = points[1]?.point;
  const dist = b ? new THREE.Vector3(...a).distanceTo(new THREE.Vector3(...b)) : 0;
  const mid: [number, number, number] = b
    ? [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2]
    : a;

  return (
    <group>
      {points.map((p, i) => (
        <mesh key={i} position={p.point}>
          <sphereGeometry args={[0.07, 16, 16]} />
          <meshBasicMaterial color="#3ddc97" />
        </mesh>
      ))}
      {b && (
        <>
          <Line points={[a, b]} color="#3ddc97" lineWidth={2} dashed dashScale={4} />
          <Html position={mid} center distanceFactor={14}>
            <div className="whitespace-nowrap rounded-full bg-signal-green px-2.5 py-1 font-mono text-xs font-semibold text-ink-950 shadow-lg">
              {dist.toFixed(2)} m
            </div>
          </Html>
        </>
      )}
    </group>
  );
}
