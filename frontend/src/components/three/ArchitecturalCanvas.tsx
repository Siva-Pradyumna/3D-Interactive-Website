"use client";

import { useEffect, useRef } from "react";
import * as THREE from "three";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { OrbitControls } from "@react-three/drei";
import type { OrbitControls as OrbitControlsImpl } from "three-stdlib";
import {
  TOWERS,
  type ApartmentUnit,
  type FloorSummary,
  type LightingMode,
  type TowerId,
} from "@/data/residences";
import { SceneEnvironment } from "./SceneEnvironment";
import { TowersScene, getFloorWorldY } from "./TowersScene";
import { FloorCutawayScene } from "./FloorCutawayScene";

export type SceneViewMode = "towers" | "floor";
export type FloorCameraAngle = "isometric" | "topdown";

interface CameraRigProps {
  viewMode: SceneViewMode;
  floorAngle: FloorCameraAngle;
  selectedTower: TowerId;
  selectedLevel: number | null;
  transitionTrigger: number;
}

function CameraRig({
  viewMode,
  floorAngle,
  selectedTower,
  selectedLevel,
  transitionTrigger,
}: CameraRigProps) {
  const { camera } = useThree();
  const controlsRef = useRef<OrbitControlsImpl>(null);
  const animatingRef = useRef(true);
  const targetPosRef = useRef(new THREE.Vector3(23, 19, 29));
  const targetLookRef = useRef(new THREE.Vector3(0, 11, 0));

  useEffect(() => {
    if (viewMode === "floor") {
      if (floorAngle === "topdown") {
        targetPosRef.current.set(0, 22, 1.6);
        targetLookRef.current.set(0, 1.6, 0);
      } else {
        targetPosRef.current.set(0, 16.5, 14.5);
        targetLookRef.current.set(0, 1.6, 0);
      }
      animatingRef.current = true;
      return;
    }

    if (selectedLevel !== null) {
      const tower = TOWERS[selectedTower];
      const floorY = getFloorWorldY(selectedLevel);
      const sideSign = selectedTower === "north" ? -1 : 1;
      targetPosRef.current.set(
        tower.xOffset + sideSign * 14.5,
        floorY + 5.2,
        tower.zOffset + 19.5
      );
      targetLookRef.current.set(tower.xOffset, floorY, tower.zOffset);
      animatingRef.current = true;
      return;
    }

    targetPosRef.current.set(23, 19, 29);
    targetLookRef.current.set(0, 11, 0);
    animatingRef.current = true;
  }, [viewMode, floorAngle, selectedTower, selectedLevel, transitionTrigger]);

  useFrame((_, delta) => {
    if (!animatingRef.current || !controlsRef.current) return;

    const step = 1 - Math.exp(-4.2 * delta);
    camera.position.lerp(targetPosRef.current, step);
    controlsRef.current.target.lerp(targetLookRef.current, step);
    controlsRef.current.update();

    if (
      camera.position.distanceTo(targetPosRef.current) < 0.08 &&
      controlsRef.current.target.distanceTo(targetLookRef.current) < 0.08
    ) {
      animatingRef.current = false;
    }
  });

  return (
    <OrbitControls
      ref={controlsRef}
      makeDefault
      enableDamping
      dampingFactor={0.07}
      enablePan={false}
      minDistance={viewMode === "floor" ? 9 : 11}
      maxDistance={viewMode === "floor" ? 30 : 58}
      minPolarAngle={viewMode === "floor" ? 0.05 : 0.18}
      maxPolarAngle={viewMode === "floor" ? Math.PI * 0.44 : Math.PI * 0.47}
      onStart={() => {
        animatingRef.current = false;
      }}
    />
  );
}

interface ArchitecturalCanvasProps {
  viewMode: SceneViewMode;
  floorAngle: FloorCameraAngle;
  lightingMode: LightingMode;
  selectedTower: TowerId;
  selectedLevel: number | null;
  hoveredFloor: { tower: TowerId; level: number } | null;
  currentFloor: FloorSummary | null;
  selectedUnitId: string | null;
  hoveredUnitId: string | null;
  transitionTrigger: number;
  onHoverFloor: (floor: { tower: TowerId; level: number } | null) => void;
  onSelectFloor: (tower: TowerId, level: number) => void;
  onHoverUnit: (unitId: string | null) => void;
  onSelectUnit: (unit: ApartmentUnit) => void;
  onReady: () => void;
}

export function ArchitecturalCanvas({
  viewMode,
  floorAngle,
  lightingMode,
  selectedTower,
  selectedLevel,
  hoveredFloor,
  currentFloor,
  selectedUnitId,
  hoveredUnitId,
  transitionTrigger,
  onHoverFloor,
  onSelectFloor,
  onHoverUnit,
  onSelectUnit,
  onReady,
}: ArchitecturalCanvasProps) {
  return (
    <Canvas
      shadows
      dpr={[1, 1.75]}
      camera={{ position: [23, 19, 29], fov: 42, near: 0.2, far: 250 }}
      gl={{
        antialias: true,
        toneMapping: THREE.ACESFilmicToneMapping,
        toneMappingExposure: 1.06,
      }}
      onCreated={() => {
        requestAnimationFrame(() => onReady());
      }}
      className="h-full w-full touch-none"
    >
      <SceneEnvironment mode={lightingMode} />

      <CameraRig
        viewMode={viewMode}
        floorAngle={floorAngle}
        selectedTower={selectedTower}
        selectedLevel={selectedLevel}
        transitionTrigger={transitionTrigger}
      />

      <TowersScene
        visible={viewMode === "towers"}
        lightingMode={lightingMode}
        selectedTower={selectedTower}
        selectedLevel={selectedLevel}
        hoveredFloor={hoveredFloor}
        onHoverFloor={onHoverFloor}
        onSelectFloor={onSelectFloor}
      />

      <FloorCutawayScene
        visible={viewMode === "floor"}
        floor={currentFloor}
        selectedUnitId={selectedUnitId}
        hoveredUnitId={hoveredUnitId}
        onHoverUnit={onHoverUnit}
        onSelectUnit={onSelectUnit}
      />
    </Canvas>
  );
}
