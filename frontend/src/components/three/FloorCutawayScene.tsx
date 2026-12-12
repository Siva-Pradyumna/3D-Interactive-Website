"use client";

import { ThreeEvent } from "@react-three/fiber";
import type { ApartmentUnit, FloorSummary } from "@/data/residences";
import { SceneBadgeSprite } from "./SceneBadgeSprite";

interface FloorCutawaySceneProps {
  floor: FloorSummary | null;
  selectedUnitId: string | null;
  hoveredUnitId: string | null;
  onHoverUnit: (unitId: string | null) => void;
  onSelectUnit: (unit: ApartmentUnit) => void;
  visible: boolean;
}

function UnitCutawayVolume({
  unit,
  isSelected,
  isHovered,
  onHover,
  onSelect,
}: {
  unit: ApartmentUnit;
  isSelected: boolean;
  isHovered: boolean;
  onHover: (hovering: boolean) => void;
  onSelect: () => void;
}) {
  const { x, z, w, d } = unit.plateRect;
  const active = isSelected || isHovered;
  const wallHeight = 1.05;

  const statusColor =
    unit.status === "Available"
      ? "#c8a46b"
      : unit.status === "Reserved"
        ? "#d48f4b"
        : "#68707d";

  const floorTint = isSelected
    ? "#f0d49c"
    : isHovered
      ? "#dfbe82"
      : unit.status === "Sold"
        ? "#4a4e57"
        : "#c9b393";

  const handleOver = (e: ThreeEvent<PointerEvent>) => {
    e.stopPropagation();
    document.body.style.cursor = "pointer";
    onHover(true);
  };

  const handleOut = (e: ThreeEvent<PointerEvent>) => {
    e.stopPropagation();
    document.body.style.cursor = "auto";
    onHover(false);
  };

  const handleClick = (e: ThreeEvent<MouseEvent>) => {
    e.stopPropagation();
    onSelect();
  };

  const liftY = active ? 0.18 : 0;

  return (
    <group position={[x, liftY, z]}>
      {/* Hardwood / Travertine Floor Plate (interactive hitbox) */}
      <mesh
        position={[0, 0.14, 0]}
        onPointerOver={handleOver}
        onPointerOut={handleOut}
        onClick={handleClick}
        castShadow
        receiveShadow
      >
        <boxGeometry args={[w - 0.16, 0.22, d - 0.16]} />
        <meshStandardMaterial
          color={floorTint}
          roughness={0.45}
          metalness={active ? 0.2 : 0.05}
          emissive={active ? "#c8a46b" : "#000000"}
          emissiveIntensity={active ? 0.35 : 0}
        />
      </mesh>

      {/* Architectural Cutaway Perimeter Walls */}
      {/* North Wall */}
      <mesh position={[0, 0.25 + wallHeight / 2, -d / 2 + 0.14]} castShadow>
        <boxGeometry args={[w - 0.18, wallHeight, 0.12]} />
        <meshStandardMaterial color={active ? "#f6efe2" : "#dfd8cc"} />
      </mesh>
      {/* South Glazed Wall */}
      <mesh position={[0, 0.25 + wallHeight / 2, d / 2 - 0.14]}>
        <boxGeometry args={[w - 0.18, wallHeight, 0.08]} />
        <meshPhysicalMaterial
          color="#9fc2d9"
          transparent
          opacity={0.42}
          roughness={0.1}
        />
      </mesh>
      {/* West Wall */}
      <mesh position={[-w / 2 + 0.14, 0.25 + wallHeight / 2, 0]} castShadow>
        <boxGeometry args={[0.12, wallHeight, d - 0.24]} />
        <meshStandardMaterial color={active ? "#f6efe2" : "#dfd8cc"} />
      </mesh>
      {/* East Wall */}
      <mesh position={[w / 2 - 0.14, 0.25 + wallHeight / 2, 0]} castShadow>
        <boxGeometry args={[0.12, wallHeight, d - 0.24]} />
        <meshStandardMaterial color={active ? "#f6efe2" : "#dfd8cc"} />
      </mesh>

      {/* Interior Partition Walls */}
      <mesh position={[0.25, 0.25 + wallHeight * 0.45, 0]} castShadow>
        <boxGeometry args={[0.1, wallHeight * 0.9, d * 0.62]} />
        <meshStandardMaterial color="#e8e1d5" />
      </mesh>
      <mesh position={[-w * 0.16, 0.25 + wallHeight * 0.45, 0.2]} castShadow>
        <boxGeometry args={[w * 0.42, wallHeight * 0.9, 0.1]} />
        <meshStandardMaterial color="#e8e1d5" />
      </mesh>

      {/* Architectural Furniture Silhouettes (Living Sofa, Island, Bed) */}
      <mesh position={[-w * 0.22, 0.42, -d * 0.18]} castShadow>
        <boxGeometry args={[1.65, 0.34, 0.85]} />
        <meshStandardMaterial color="#ebe5da" roughness={0.8} />
      </mesh>
      <mesh position={[w * 0.16, 0.48, -d * 0.2]} castShadow>
        <boxGeometry args={[1.25, 0.45, 0.65]} />
        <meshStandardMaterial color="#b39b78" roughness={0.4} />
      </mesh>
      <mesh position={[w * 0.22, 0.4, d * 0.2]} castShadow>
        <boxGeometry args={[1.45, 0.32, 1.35]} />
        <meshStandardMaterial color="#f5f0e7" roughness={0.85} />
      </mesh>

      {/* Cantilevered Balcony Terrace */}
      <mesh
        position={[0, 0.12, z < 0 ? -d / 2 - 0.55 : d / 2 + 0.55]}
        receiveShadow
      >
        <boxGeometry args={[w * 0.78, 0.16, 1.0]} />
        <meshStandardMaterial color="#a89e8e" roughness={0.6} />
      </mesh>
      <mesh position={[0, 0.52, z < 0 ? -d / 2 - 1.02 : d / 2 + 1.02]}>
        <boxGeometry args={[w * 0.78, 0.62, 0.05]} />
        <meshPhysicalMaterial
          color={active ? "#f2d399" : "#9dc0d6"}
          transparent
          opacity={0.48}
          roughness={0.08}
        />
      </mesh>

      {/* Secondary Wrap-Around Side Terrace for Corner & Penthouse Units */}
      {unit.plateRect.balconySide === "wrap" && (
        <>
          <mesh
            position={[x < 0 ? -w / 2 - 0.5 : w / 2 + 0.5, 0.12, 0]}
            receiveShadow
          >
            <boxGeometry args={[0.92, 0.16, d * 0.66]} />
            <meshStandardMaterial color="#a89e8e" roughness={0.6} />
          </mesh>
          <mesh position={[x < 0 ? -w / 2 - 0.94 : w / 2 + 0.94, 0.52, 0]}>
            <boxGeometry args={[0.05, 0.62, d * 0.66]} />
            <meshPhysicalMaterial
              color={active ? "#f2d399" : "#9dc0d6"}
              transparent
              opacity={0.48}
              roughness={0.08}
            />
          </mesh>
        </>
      )}

      {/* Highlight Frame Ring */}
      {active && (
        <mesh position={[0, 0.04, 0]}>
          <boxGeometry args={[w + 0.12, 0.06, d + 0.12]} />
          <meshStandardMaterial
            color="#c8a46b"
            emissive="#c8a46b"
            emissiveIntensity={0.95}
          />
        </mesh>
      )}

      {/* Floating Crisp Unit Pill */}
      <SceneBadgeSprite
        position={[0, 1.85, 0]}
        scaleWidth={3.9}
        active={isSelected}
        dotColor={statusColor}
        text={`${unit.unitNumber.replace("Residence ", "")} · ${unit.type}`}
        onClick={onSelect}
        onHover={onHover}
      />
    </group>
  );
}

export function FloorCutawayScene({
  floor,
  selectedUnitId,
  hoveredUnitId,
  onHoverUnit,
  onSelectUnit,
  visible,
}: FloorCutawaySceneProps) {
  if (!visible || !floor) return null;

  return (
    <group position={[0, 1.5, 0]}>
      {/* Architectural Presentation Base Plinth */}
      <mesh position={[0, -0.25, 0]} receiveShadow>
        <boxGeometry args={[17.6, 0.45, 13.6]} />
        <meshStandardMaterial
          color="#171b22"
          roughness={0.5}
          metalness={0.25}
        />
      </mesh>
      <mesh position={[0, -0.02, 0]} receiveShadow>
        <boxGeometry args={[16.8, 0.08, 12.8]} />
        <meshStandardMaterial
          color="#262b34"
          roughness={0.4}
          metalness={0.35}
        />
      </mesh>

      {/* Central Elevator & Lobby Core */}
      <group position={[0, 0.62, 0]}>
        <mesh castShadow receiveShadow>
          <boxGeometry args={[1.6, 1.15, 11.4]} />
          <meshStandardMaterial
            color="#2b303a"
            roughness={0.55}
            metalness={0.3}
          />
        </mesh>
        <mesh position={[0, 0.6, 0]}>
          <boxGeometry args={[1.3, 0.06, 11.0]} />
          <meshStandardMaterial
            color="#c8a46b"
            emissive="#c8a46b"
            emissiveIntensity={0.45}
          />
        </mesh>
      </group>

      {/* Apartment Units */}
      {floor.units.map((unit) => (
        <UnitCutawayVolume
          key={unit.id}
          unit={unit}
          isSelected={selectedUnitId === unit.id}
          isHovered={hoveredUnitId === unit.id}
          onHover={(hovering) => onHoverUnit(hovering ? unit.id : null)}
          onSelect={() => onSelectUnit(unit)}
        />
      ))}
    </group>
  );
}
