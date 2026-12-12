"use client";

import { useMemo, useRef } from "react";
import * as THREE from "three";
import { useFrame, ThreeEvent } from "@react-three/fiber";
import {
  TOWERS,
  type LightingMode,
  type TowerId,
} from "@/data/residences";
import { SceneBadgeSprite } from "./SceneBadgeSprite";

export const FLOOR_HEIGHT = 1.08;
export const PODIUM_TOP_Y = 2.4;

export function getFloorWorldY(level: number): number {
  return PODIUM_TOP_Y + (level - 0.5) * FLOOR_HEIGHT;
}

interface TowersSceneProps {
  lightingMode: LightingMode;
  selectedTower: TowerId;
  selectedLevel: number | null;
  hoveredFloor: { tower: TowerId; level: number } | null;
  onHoverFloor: (floor: { tower: TowerId; level: number } | null) => void;
  onSelectFloor: (tower: TowerId, level: number) => void;
  visible: boolean;
}

interface FloorUnitMeshProps {
  tower: TowerId;
  level: number;
  width: number;
  depth: number;
  y: number;
  isSelected: boolean;
  isHovered: boolean;
  lightingMode: LightingMode;
  onHover: (hovering: boolean) => void;
  onSelect: () => void;
}

function FloorSlice({
  tower,
  level,
  width,
  depth,
  y,
  isSelected,
  isHovered,
  lightingMode,
  onHover,
  onSelect,
}: FloorUnitMeshProps) {
  const highlightRef = useRef<THREE.MeshStandardMaterial>(null);

  // Taper upper penthouse setbacks subtly for sculptural architectural silhouette
  const setback =
    tower === "north" && level >= 18
      ? 0.91
      : tower === "south" && level >= 14
        ? 0.92
        : 1.0;

  const w = width * setback;
  const d = depth * setback;

  // Deterministic warm apartment window glow variation at sunset/night
  const windowWarmth = useMemo(() => {
    const seed = ((level * 17 + (tower === "north" ? 5 : 13)) % 10) / 10;
    return 0.35 + seed * 0.65;
  }, [level, tower]);

  useFrame(({ clock }) => {
    if (!highlightRef.current) return;
    if (isSelected) {
      const pulse = 0.75 + Math.sin(clock.elapsedTime * 3.2) * 0.25;
      highlightRef.current.emissiveIntensity = 1.15 * pulse;
    } else if (isHovered) {
      highlightRef.current.emissiveIntensity = 0.9;
    } else {
      highlightRef.current.emissiveIntensity =
        lightingMode === "night"
          ? 0.52 * windowWarmth
          : lightingMode === "sunset"
            ? 0.28 * windowWarmth
            : 0.04;
    }
  });

  const handlePointerOver = (e: ThreeEvent<PointerEvent>) => {
    e.stopPropagation();
    document.body.style.cursor = "pointer";
    onHover(true);
  };

  const handlePointerOut = (e: ThreeEvent<PointerEvent>) => {
    e.stopPropagation();
    document.body.style.cursor = "auto";
    onHover(false);
  };

  const handleClick = (e: ThreeEvent<MouseEvent>) => {
    e.stopPropagation();
    onSelect();
  };

  const active = isSelected || isHovered;
  const slabColor = isSelected
    ? "#ebd099"
    : isHovered
      ? "#d9b97c"
      : "#c9c1b4";

  const coreEmissive = active
    ? "#e8be72"
    : lightingMode === "night"
      ? "#f0b96a"
      : lightingMode === "sunset"
        ? "#e59a54"
        : "#2a3542";

  return (
    <group position={[0, y, 0]}>
      {/* Architectural floor slab cornice */}
      <mesh
        position={[0, -FLOOR_HEIGHT / 2 + 0.09, 0]}
        castShadow
        receiveShadow
      >
        <boxGeometry args={[w + 0.55, 0.16, d + 0.55]} />
        <meshStandardMaterial
          color={slabColor}
          metalness={active ? 0.55 : 0.32}
          roughness={active ? 0.25 : 0.48}
          emissive={active ? "#c8a46b" : "#000000"}
          emissiveIntensity={active ? 0.5 : 0}
        />
      </mesh>

      {/* Recessed luminous interior core (interactive target) */}
      <mesh
        onPointerOver={handlePointerOver}
        onPointerOut={handlePointerOut}
        onClick={handleClick}
        castShadow
        receiveShadow
      >
        <boxGeometry args={[w - 0.16, FLOOR_HEIGHT - 0.18, d - 0.16]} />
        <meshStandardMaterial
          ref={highlightRef}
          color={active ? "#f2d69b" : "#222b36"}
          emissive={coreEmissive}
          emissiveIntensity={0.2}
          roughness={0.35}
          metalness={0.2}
        />
      </mesh>

      {/* Exterior glass curtain wall & balcony balustrade wrap */}
      <mesh
        onPointerOver={handlePointerOver}
        onPointerOut={handlePointerOut}
        onClick={handleClick}
      >
        <boxGeometry args={[w + 0.1, FLOOR_HEIGHT - 0.14, d + 0.1]} />
        <meshPhysicalMaterial
          color={active ? "#f7dfb0" : "#89a4ba"}
          transparent
          opacity={active ? 0.46 : 0.34}
          roughness={0.08}
          metalness={0.18}
          reflectivity={0.9}
          ior={1.45}
        />
      </mesh>

      {/* Cantilevered glass balcony fins on front & back */}
      <mesh position={[0, -0.18, d / 2 + 0.22]}>
        <boxGeometry args={[w * 0.72, 0.26, 0.04]} />
        <meshPhysicalMaterial
          color={active ? "#f5d79b" : "#a8c0d4"}
          transparent
          opacity={0.48}
          roughness={0.1}
        />
      </mesh>
      <mesh position={[0, -0.18, -d / 2 - 0.22]}>
        <boxGeometry args={[w * 0.72, 0.26, 0.04]} />
        <meshPhysicalMaterial
          color={active ? "#f5d79b" : "#a8c0d4"}
          transparent
          opacity={0.48}
          roughness={0.1}
        />
      </mesh>

      {/* Floating 3D indicator badge for hovered or selected floor */}
      {(isSelected || isHovered) && (
        <SceneBadgeSprite
          position={[w / 2 + 2.4, 0.15, 0]}
          scaleWidth={4.2}
          active={isSelected}
          text={`LEVEL ${level} · ${tower === "north" ? "NORTH" : "SOUTH"}`}
        />
      )}
    </group>
  );
}

function ArchitecturalTower({
  towerId,
  lightingMode,
  selectedFloor,
  hoveredFloor,
  onHoverFloor,
  onSelectFloor,
}: {
  towerId: TowerId;
  lightingMode: LightingMode;
  selectedFloor: number | null;
  hoveredFloor: number | null;
  onHoverFloor: (level: number | null) => void;
  onSelectFloor: (level: number) => void;
}) {
  const tower = TOWERS[towerId];
  const levels = useMemo(() => {
    const arr: number[] = [];
    for (let l = tower.minLevel; l <= tower.maxLevel; l++) {
      arr.push(l);
    }
    return arr;
  }, [tower.minLevel, tower.maxLevel]);

  const totalHeight = tower.maxLevel * FLOOR_HEIGHT;
  const roofY = PODIUM_TOP_Y + totalHeight;

  return (
    <group position={[tower.xOffset, 0, tower.zOffset]}>
      {/* Vertical champagne-bronze corner architectural mullions */}
      {[
        [-tower.width / 2 - 0.14, -tower.depth / 2 - 0.14],
        [tower.width / 2 + 0.14, -tower.depth / 2 - 0.14],
        [-tower.width / 2 - 0.14, tower.depth / 2 + 0.14],
        [tower.width / 2 + 0.14, tower.depth / 2 + 0.14],
      ].map(([cx, cz], idx) => (
        <mesh
          key={idx}
          position={[cx, PODIUM_TOP_Y + (totalHeight * 0.85) / 2, cz]}
          castShadow
        >
          <boxGeometry args={[0.16, totalHeight * 0.85, 0.16]} />
          <meshStandardMaterial
            color="#9a7d4e"
            metalness={0.7}
            roughness={0.32}
          />
        </mesh>
      ))}

      {/* Interactive residential floor slices */}
      {levels.map((level) => (
        <FloorSlice
          key={level}
          tower={towerId}
          level={level}
          width={tower.width}
          depth={tower.depth}
          y={getFloorWorldY(level)}
          isSelected={selectedFloor === level}
          isHovered={hoveredFloor === level}
          lightingMode={lightingMode}
          onHover={(hovering) => onHoverFloor(hovering ? level : null)}
          onSelect={() => onSelectFloor(level)}
        />
      ))}

      {/* Sculpted Crown & Sky Parapet */}
      <group position={[0, roofY, 0]}>
        <mesh position={[0, 0.35, 0]} castShadow receiveShadow>
          <boxGeometry
            args={[tower.width * 0.94, 0.65, tower.depth * 0.94]}
          />
          <meshStandardMaterial
            color="#1c2028"
            metalness={0.5}
            roughness={0.4}
          />
        </mesh>
        {/* Illuminated crown trim */}
        <mesh position={[0, 0.72, 0]}>
          <boxGeometry
            args={[tower.width * 0.96, 0.1, tower.depth * 0.96]}
          />
          <meshStandardMaterial
            color="#c8a46b"
            emissive="#c8a46b"
            emissiveIntensity={lightingMode === "night" ? 1.1 : 0.35}
            metalness={0.75}
            roughness={0.25}
          />
        </mesh>
        {/* Cantilevered architectural roof canopy */}
        <mesh
          position={[0, 1.18, 0]}
          rotation={[0, 0, towerId === "north" ? -0.06 : 0.06]}
          castShadow
        >
          <boxGeometry
            args={[tower.width * 1.02, 0.18, tower.depth * 1.02]}
          />
          <meshStandardMaterial
            color="#d2cabd"
            metalness={0.45}
            roughness={0.3}
          />
        </mesh>
      </group>
    </group>
  );
}

function StylizedTree({
  position,
  scale = 1,
}: {
  position: [number, number, number];
  scale?: number;
}) {
  return (
    <group position={position} scale={scale}>
      <mesh position={[0, 0.45, 0]} castShadow>
        <cylinderGeometry args={[0.08, 0.12, 0.9, 6]} />
        <meshStandardMaterial color="#4e3d2f" roughness={0.9} />
      </mesh>
      <mesh position={[0, 1.25, 0]} castShadow>
        <dodecahedronGeometry args={[0.62, 1]} />
        <meshStandardMaterial color="#3c5a45" roughness={0.85} />
      </mesh>
      <mesh position={[0.22, 1.05, 0.18]} castShadow>
        <dodecahedronGeometry args={[0.42, 1]} />
        <meshStandardMaterial color="#486b51" roughness={0.85} />
      </mesh>
    </group>
  );
}

export function TowersScene({
  lightingMode,
  selectedTower,
  selectedLevel,
  hoveredFloor,
  onHoverFloor,
  onSelectFloor,
  visible,
}: TowersSceneProps) {
  const waterRef = useRef<THREE.MeshStandardMaterial>(null);

  useFrame(({ clock }) => {
    if (waterRef.current) {
      waterRef.current.roughness =
        0.08 + Math.sin(clock.elapsedTime * 1.2) * 0.025;
    }
  });

  const treePositions: Array<[number, number, number, number]> = useMemo(
    () => [
      [-11.5, 0.25, 6.2, 1.1],
      [-9.2, 0.25, 8.1, 0.95],
      [-6.5, 0.25, 8.8, 1.15],
      [6.8, 0.25, -7.8, 1.05],
      [9.6, 0.25, -6.5, 1.2],
      [11.4, 0.25, 4.8, 0.9],
      [-11.8, 0.25, -5.2, 1.0],
      [-3.5, 2.4, 4.6, 0.72],
      [3.5, 2.4, -4.4, 0.72],
      [0.2, 2.4, 5.2, 0.68],
    ],
    []
  );

  if (!visible) return null;

  return (
    <group>
      {/* Surrounding Harbor Water Plane */}
      <mesh
        rotation={[-Math.PI / 2, 0, 0]}
        position={[0, -0.35, 0]}
        receiveShadow
      >
        <circleGeometry args={[120, 64]} />
        <meshStandardMaterial
          ref={waterRef}
          color={
            lightingMode === "night"
              ? "#091526"
              : lightingMode === "sunset"
                ? "#2b384e"
                : "#2d5b78"
          }
          metalness={0.82}
          roughness={0.09}
        />
      </mesh>

      {/* Landscaped Waterfront Site Peninsula */}
      <mesh position={[0, 0, 0]} receiveShadow>
        <boxGeometry args={[28, 0.7, 22]} />
        <meshStandardMaterial color="#3c4045" roughness={0.85} />
      </mesh>

      {/* Travertine Promenade Plaza */}
      <mesh position={[0, 0.4, 0]} receiveShadow>
        <boxGeometry args={[25.5, 0.18, 19.5]} />
        <meshStandardMaterial color="#b9ae9c" roughness={0.72} />
      </mesh>

      {/* Manicured Lawn Terraces */}
      <mesh position={[-8.8, 0.46, 6.8]} receiveShadow>
        <boxGeometry args={[6.8, 0.14, 4.4]} />
        <meshStandardMaterial color="#3f5d44" roughness={0.92} />
      </mesh>
      <mesh position={[8.8, 0.46, -6.4]} receiveShadow>
        <boxGeometry args={[6.8, 0.14, 4.4]} />
        <meshStandardMaterial color="#3f5d44" roughness={0.92} />
      </mesh>

      {/* Central Infinity Reflection Pool */}
      <mesh position={[0, 0.5, 5.8]} receiveShadow>
        <boxGeometry args={[10.5, 0.12, 4.2]} />
        <meshStandardMaterial
          color={lightingMode === "night" ? "#164463" : "#2f7da3"}
          emissive={lightingMode === "night" ? "#1c5a7d" : "#000000"}
          emissiveIntensity={lightingMode === "night" ? 0.45 : 0}
          metalness={0.65}
          roughness={0.08}
        />
      </mesh>

      {/* Podium Amenity Pavilion & Lobby */}
      <group position={[0, 1.4, 0]}>
        {/* Podium Core */}
        <mesh castShadow receiveShadow>
          <boxGeometry args={[18.8, 1.85, 11.4]} />
          <meshStandardMaterial
            color="#d8d0c3"
            roughness={0.55}
            metalness={0.12}
          />
        </mesh>
        {/* Podium Glass Lobby Band */}
        <mesh position={[0, -0.1, 0]}>
          <boxGeometry args={[19.0, 1.3, 11.6]} />
          <meshPhysicalMaterial
            color="#a9c0d1"
            emissive={lightingMode === "night" ? "#e0a95b" : "#403526"}
            emissiveIntensity={lightingMode === "night" ? 0.55 : 0.12}
            transparent
            opacity={0.78}
            roughness={0.12}
          />
        </mesh>
        {/* Podium Roof Deck */}
        <mesh position={[0, 0.96, 0]} castShadow receiveShadow>
          <boxGeometry args={[19.8, 0.22, 12.2]} />
          <meshStandardMaterial color="#c2b7a6" roughness={0.5} />
        </mesh>
      </group>

      {/* Porte-Cochère Arrival Canopy */}
      <group position={[0, 1.5, -7.2]}>
        <mesh castShadow receiveShadow>
          <boxGeometry args={[7.4, 0.18, 3.2]} />
          <meshStandardMaterial
            color="#c8a46b"
            metalness={0.6}
            roughness={0.3}
          />
        </mesh>
        <mesh position={[-3.2, -0.55, 1.1]} castShadow>
          <cylinderGeometry args={[0.14, 0.14, 1.1, 12]} />
          <meshStandardMaterial color="#8f7348" metalness={0.6} />
        </mesh>
        <mesh position={[3.2, -0.55, 1.1]} castShadow>
          <cylinderGeometry args={[0.14, 0.14, 1.1, 12]} />
          <meshStandardMaterial color="#8f7348" metalness={0.6} />
        </mesh>
      </group>

      {/* Suspended Glass Skybridge Lounge connecting North & South Towers at Level 5 */}
      <group position={[0, getFloorWorldY(5), 0.15]}>
        <mesh castShadow receiveShadow>
          <boxGeometry args={[5.8, FLOOR_HEIGHT * 0.85, 2.8]} />
          <meshPhysicalMaterial
            color="#9eb7c9"
            emissive={lightingMode === "night" ? "#e8b366" : "#222933"}
            emissiveIntensity={lightingMode === "night" ? 0.45 : 0.1}
            transparent
            opacity={0.62}
            roughness={0.1}
          />
        </mesh>
        <mesh position={[0, -FLOOR_HEIGHT * 0.42, 0]}>
          <boxGeometry args={[6.0, 0.14, 3.0]} />
          <meshStandardMaterial
            color="#c8a46b"
            metalness={0.55}
            roughness={0.3}
          />
        </mesh>
      </group>

      {/* North & South Sculpted Towers */}
      <ArchitecturalTower
        towerId="north"
        lightingMode={lightingMode}
        selectedFloor={selectedTower === "north" ? selectedLevel : null}
        hoveredFloor={
          hoveredFloor?.tower === "north" ? hoveredFloor.level : null
        }
        onHoverFloor={(lvl) =>
          onHoverFloor(lvl !== null ? { tower: "north", level: lvl } : null)
        }
        onSelectFloor={(lvl) => onSelectFloor("north", lvl)}
      />

      <ArchitecturalTower
        towerId="south"
        lightingMode={lightingMode}
        selectedFloor={selectedTower === "south" ? selectedLevel : null}
        hoveredFloor={
          hoveredFloor?.tower === "south" ? hoveredFloor.level : null
        }
        onHoverFloor={(lvl) =>
          onHoverFloor(lvl !== null ? { tower: "south", level: lvl } : null)
        }
        onSelectFloor={(lvl) => onSelectFloor("south", lvl)}
      />

      {/* Landscaped Trees */}
      {treePositions.map(([x, y, z, s], idx) => (
        <StylizedTree key={idx} position={[x, y, z]} scale={s} />
      ))}
    </group>
  );
}
