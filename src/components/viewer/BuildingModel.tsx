"use client";

import { useMemo } from "react";
import * as THREE from "three";
import type { ThreeEvent } from "@react-three/fiber";
import { buildBuilding, type Box, type FloorGeometry } from "@/lib/geometry";
import { MATERIAL_SLOTS } from "@/lib/mock-data";
import { useViewer } from "@/lib/viewer-store";

function useResolvedMaterials() {
  const materials = useViewer((s) => s.materials);
  return useMemo(() => {
    const find = (slot: string) => {
      const s = MATERIAL_SLOTS.find((m) => m.id === slot)!;
      return s.options.find((o) => o.id === materials[slot]) ?? s.options[0];
    };
    return { floor: find("flooring"), wall: find("walls"), accent: find("kitchen") };
  }, [materials]);
}

export function BuildingModel({ clippingPlanes }: { clippingPlanes: THREE.Plane[] }) {
  const geometry = useMemo<FloorGeometry[]>(() => buildBuilding(), []);
  const mats = useResolvedMaterials();

  const activeFloor = useViewer((s) => s.activeFloor);
  const staging = useViewer((s) => s.staging);
  const tool = useViewer((s) => s.tool);
  const selected = useViewer((s) => s.selectedObjectId);
  const selectObject = useViewer((s) => s.selectObject);
  const addMeasurePoint = useViewer((s) => s.addMeasurePoint);

  const showFurniture = staging !== "empty";

  function handleClick(e: ThreeEvent<MouseEvent>, box: Box) {
    e.stopPropagation();
    if (tool === "measure") {
      addMeasurePoint([e.point.x, e.point.y, e.point.z]);
      return;
    }
    if (tool === "none" && box.objectId) selectObject(box.objectId);
  }

  return (
    <group>
      {geometry.map((floor) => {
        const visible = !activeFloor || activeFloor === floor.id;
        return (
          <group key={floor.id} visible={visible}>
            {floor.boxes.map((box, i) => {
              if (box.kind === "furniture" && !showFurniture) return null;
              const isSelected = !!box.objectId && box.objectId === selected;

              let color = "#d8d6d0";
              let roughness = 0.85;
              let metalness = 0;
              let emissive = "#000000";
              let emissiveIntensity = 0;
              let transparent = false;
              let opacity = 1;

              if (box.surface === "floor") {
                color = mats.floor.hex; roughness = mats.floor.roughness; metalness = mats.floor.metalness;
              } else if (box.surface === "wall") {
                color = mats.wall.hex; roughness = mats.wall.roughness; metalness = mats.wall.metalness;
              } else if (box.surface === "accent") {
                color = mats.accent.hex; roughness = mats.accent.roughness; metalness = mats.accent.metalness;
              } else if (box.kind === "window") {
                color = "#bfe6ff"; metalness = 0.1; roughness = 0.05;
                transparent = true; opacity = 0.4;
                emissive = "#7fb8ff"; emissiveIntensity = 0.6;
              } else if (box.kind === "roof") {
                color = "#2a2c33"; roughness = 0.9;
              } else if (box.kind === "furniture") {
                color = "#8a8780"; roughness = 0.7;
              }

              if (isSelected) {
                emissive = "#6d8cff";
                emissiveIntensity = 0.9;
              }

              return (
                <mesh
                  key={i}
                  position={box.position}
                  castShadow={box.kind !== "slab" && box.kind !== "window"}
                  receiveShadow={box.kind === "slab" || box.kind === "wall"}
                  onClick={box.objectId || tool === "measure" ? (e) => handleClick(e, box) : undefined}
                  onPointerOver={
                    box.objectId && tool === "none"
                      ? (e) => {
                          e.stopPropagation();
                          document.body.style.cursor = "pointer";
                        }
                      : undefined
                  }
                  onPointerOut={() => (document.body.style.cursor = "auto")}
                >
                  <boxGeometry args={box.size} />
                  <meshStandardMaterial
                    color={color}
                    roughness={roughness}
                    metalness={metalness}
                    emissive={emissive}
                    emissiveIntensity={emissiveIntensity}
                    transparent={transparent}
                    opacity={opacity}
                    clippingPlanes={clippingPlanes}
                    clipShadows
                  />
                </mesh>
              );
            })}
          </group>
        );
      })}
    </group>
  );
}
