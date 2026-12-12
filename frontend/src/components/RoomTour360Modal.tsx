"use client";

import { Suspense, useEffect, useRef, useState } from "react";
import * as THREE from "three";
import { Canvas, useFrame, useLoader, useThree } from "@react-three/fiber";
import { OrbitControls } from "@react-three/drei";
import {
  CalendarCheck,
  Compass,
  Move,
  Sparkles,
  X,
  ZoomIn,
  ZoomOut,
} from "lucide-react";
import {
  PANORAMA_ROOMS,
  type ApartmentUnit,
  type PanoramaRoom,
} from "@/data/residences";

interface RoomTour360ModalProps {
  isOpen: boolean;
  unit: ApartmentUnit | null;
  onClose: () => void;
  onBookViewing: (unit: ApartmentUnit | null) => void;
}

function PanoramaSphere({
  imageUrl,
  autoRotate,
  onReady,
}: {
  imageUrl: string;
  autoRotate: boolean;
  onReady: () => void;
}) {
  const texture = useLoader(THREE.TextureLoader, imageUrl);
  const meshRef = useRef<THREE.Mesh>(null);

  useEffect(() => {
    texture.colorSpace = THREE.SRGBColorSpace;
    texture.mapping = THREE.EquirectangularReflectionMapping;
    texture.needsUpdate = true;
    onReady();
  }, [texture, onReady]);

  useFrame((_, delta) => {
    if (autoRotate && meshRef.current) {
      meshRef.current.rotation.y += delta * 0.035;
    }
  });

  return (
    <mesh ref={meshRef} scale={[-1, 1, 1]}>
      <sphereGeometry args={[50, 64, 48]} />
      <meshBasicMaterial map={texture} side={THREE.BackSide} />
    </mesh>
  );
}

function FovController({ fov }: { fov: number }) {
  const { camera } = useThree();

  useFrame((_, delta) => {
    if (camera instanceof THREE.PerspectiveCamera) {
      const next = THREE.MathUtils.lerp(camera.fov, fov, Math.min(1, delta * 8));
      if (Math.abs(next - camera.fov) > 0.05) {
        camera.fov = next;
        camera.updateProjectionMatrix();
      }
    }
  });

  return null;
}

export function RoomTour360Modal({
  isOpen,
  unit,
  onClose,
  onBookViewing,
}: RoomTour360ModalProps) {
  const [activeRoomId, setActiveRoomId] = useState<string>(
    PANORAMA_ROOMS[0].id
  );
  const [autoRotate, setAutoRotate] = useState(true);
  const [hasInteracted, setHasInteracted] = useState(false);
  const [loadingRoom, setLoadingRoom] = useState(true);
  const [fov, setFov] = useState(68);

  useEffect(() => {
    if (isOpen) {
      setHasInteracted(false);
      setFov(68);
      for (const room of PANORAMA_ROOMS) {
        useLoader.preload(THREE.TextureLoader, room.imageUrl);
      }
    }
  }, [isOpen]);

  if (!isOpen) return null;

  const activeRoom: PanoramaRoom =
    PANORAMA_ROOMS.find((r) => r.id === activeRoomId) ?? PANORAMA_ROOMS[0];

  const adjustZoom = (deltaFov: number) => {
    setFov((prev) => Math.min(86, Math.max(38, prev + deltaFov)));
  };

  return (
    <div
      className="fixed inset-0 z-50 flex flex-col bg-[#07090d]"
      role="dialog"
      aria-modal="true"
      aria-label="360 Degree Virtual Room Tour"
    >
      {/* Top Bar */}
      <header className="pointer-events-none absolute inset-x-0 top-0 z-20 flex flex-wrap items-center justify-between gap-3 bg-gradient-to-b from-black/80 via-black/40 to-transparent px-4 py-4 sm:px-8">
        <div className="pointer-events-auto">
          <p className="text-[11px] uppercase tracking-[0.26em] text-[#c8a46b]">
            360° Interior Experience
            {unit ? ` · ${unit.unitNumber}` : " · Signature Residence"}
          </p>
          <h2 className="font-serif-display text-2xl font-medium text-[#f4efe6] sm:text-3xl">
            {activeRoom.label}
          </h2>
          <p className="mt-0.5 hidden text-xs text-[#d6d0c4]/85 sm:block">
            {activeRoom.subtitle}
          </p>
        </div>

        <div className="pointer-events-auto flex items-center gap-2">
          <div className="hidden items-center rounded-full border border-white/15 bg-black/50 p-1 backdrop-blur-md sm:flex">
            <button
              type="button"
              onClick={() => adjustZoom(8)}
              aria-label="Zoom out"
              className="rounded-full p-1.5 text-[#d6d0c4] transition hover:bg-white/10 hover:text-white cursor-pointer"
            >
              <ZoomOut className="h-3.5 w-3.5" />
            </button>
            <button
              type="button"
              onClick={() => adjustZoom(-8)}
              aria-label="Zoom in"
              className="rounded-full p-1.5 text-[#d6d0c4] transition hover:bg-white/10 hover:text-white cursor-pointer"
            >
              <ZoomIn className="h-3.5 w-3.5" />
            </button>
          </div>

          <button
            type="button"
            onClick={() => setAutoRotate((prev) => !prev)}
            className={`hidden items-center gap-1.5 rounded-full border px-3.5 py-2 text-xs font-medium backdrop-blur-md transition sm:flex cursor-pointer ${
              autoRotate
                ? "border-[#c8a46b]/60 bg-[#c8a46b]/20 text-[#e6c994]"
                : "border-white/15 bg-black/50 text-[#d6d0c4]"
            }`}
          >
            <Compass className="h-3.5 w-3.5" />
            {autoRotate ? "Auto-Pan On" : "Auto-Pan Off"}
          </button>

          <button
            type="button"
            onClick={() => onBookViewing(unit)}
            className="flex items-center gap-2 rounded-full bg-[#c8a46b] px-4 py-2 text-xs font-semibold text-[#0b0d11] transition hover:bg-[#d9b87e] cursor-pointer"
          >
            <CalendarCheck className="h-3.5 w-3.5" />
            Book Viewing
          </button>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close 360 tour"
            className="flex h-10 w-10 items-center justify-center rounded-full border border-white/20 bg-black/60 text-[#f4efe6] backdrop-blur-md transition hover:border-[#c8a46b] hover:text-[#c8a46b] cursor-pointer"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
      </header>

      {/* Interactive 360° WebGL Panorama Canvas */}
      <div
        className="relative h-full w-full flex-1"
        onPointerDown={() => {
          setHasInteracted(true);
          setAutoRotate(false);
        }}
        onWheel={(e) => {
          adjustZoom(e.deltaY > 0 ? 4 : -4);
        }}
      >
        <Canvas
          camera={{ position: [0, 0, 0.1], fov: 68, near: 0.05, far: 120 }}
          dpr={[1, 1.75]}
          className="h-full w-full cursor-grab active:cursor-grabbing touch-none"
        >
          <FovController fov={fov} />

          <Suspense fallback={null}>
            <PanoramaSphere
              key={activeRoom.id}
              imageUrl={activeRoom.imageUrl}
              autoRotate={autoRotate}
              onReady={() => setLoadingRoom(false)}
            />
          </Suspense>

          <OrbitControls
            enableZoom={false}
            enablePan={false}
            rotateSpeed={-0.45}
            enableDamping
            dampingFactor={0.08}
          />
        </Canvas>

        {loadingRoom && (
          <div className="pointer-events-none absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 rounded-full border border-[#c8a46b]/40 bg-black/80 px-4 py-2 text-xs text-[#f4efe6] backdrop-blur-md">
            <span className="flex items-center gap-2">
              <span className="h-3.5 w-3.5 animate-spin rounded-full border-2 border-[#c8a46b]/30 border-t-[#c8a46b]" />
              Loading 360° room...
            </span>
          </div>
        )}

        {/* Subtle drag instruction pill */}
        {!loadingRoom && !hasInteracted && (
          <div className="pointer-events-none absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 rounded-full border border-white/20 bg-black/65 px-5 py-2.5 text-xs tracking-wider text-[#f4efe6] backdrop-blur-md">
            <span className="flex items-center gap-2">
              <Move className="h-4 w-4 text-[#c8a46b]" />
              Drag to look around 360° · Scroll to zoom
            </span>
          </div>
        )}
      </div>

      {/* Bottom Room Tabs & Highlights */}
      <footer className="pointer-events-none absolute inset-x-0 bottom-0 z-20 flex flex-col items-center gap-3 bg-gradient-to-t from-black/85 via-black/45 to-transparent px-4 pb-5 pt-10 sm:px-8">
        {/* Room Highlights */}
        <div className="hidden flex-wrap items-center justify-center gap-2 sm:flex">
          {activeRoom.highlights.map((item) => (
            <span
              key={item}
              className="flex items-center gap-1.5 rounded-full border border-white/10 bg-black/55 px-3 py-1 text-[11px] text-[#e2ddd3] backdrop-blur-md"
            >
              <Sparkles className="h-3 w-3 text-[#c8a46b]" />
              {item}
            </span>
          ))}
        </div>

        {/* Room Switcher Tabs */}
        <div
          className="pointer-events-auto flex max-w-full items-center gap-1.5 overflow-x-auto rounded-full border border-white/15 bg-[#0e1117]/90 p-1.5 shadow-2xl backdrop-blur-xl"
          role="tablist"
          aria-label="360 Tour Rooms"
        >
          {PANORAMA_ROOMS.map((room) => {
            const selected = room.id === activeRoom.id;
            return (
              <button
                key={room.id}
                type="button"
                role="tab"
                aria-selected={selected}
                onClick={() => {
                  if (room.id !== activeRoomId) {
                    setLoadingRoom(true);
                    setActiveRoomId(room.id);
                  }
                }}
                className={`whitespace-nowrap rounded-full px-4 py-2 text-xs font-medium tracking-wide transition cursor-pointer ${
                  selected
                    ? "bg-[#c8a46b] text-[#0b0d11] shadow"
                    : "text-[#d6d0c4] hover:bg-white/10 hover:text-white"
                }`}
              >
                {room.label}
              </button>
            );
          })}
        </div>
      </footer>
    </div>
  );
}
