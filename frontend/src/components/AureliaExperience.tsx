"use client";

import { useEffect, useMemo, useState } from "react";
import dynamic from "next/dynamic";
import {
  ArrowLeft,
  Bath,
  BedDouble,
  Building2,
  CalendarCheck,
  ChevronRight,
  Eye,
  Layers,
  Maximize2,
  Moon,
  RotateCcw,
  SlidersHorizontal,
  Sun,
  Sunrise,
  X,
} from "lucide-react";
import {
  PROJECT_INFO,
  TOWERS,
  getAllFloorsForTower,
  getFloorData,
  type ApartmentUnit,
  type LightingMode,
  type TowerId,
} from "@/data/residences";
import type {
  FloorCameraAngle,
  SceneViewMode,
} from "./three/ArchitecturalCanvas";

const ArchitecturalCanvas = dynamic(
  () =>
    import("./three/ArchitecturalCanvas").then(
      (mod) => mod.ArchitecturalCanvas
    ),
  { ssr: false }
);
import { LoadingOverlay } from "./LoadingOverlay";
import { ApartmentPlanModal } from "./ApartmentPlanModal";
import { RoomTour360Modal } from "./RoomTour360Modal";
import { ContactModal } from "./ContactModal";
import { AboutModal } from "./AboutModal";

export function AureliaExperience() {
  const [sceneReady, setSceneReady] = useState(false);
  const [viewMode, setViewMode] = useState<SceneViewMode>("towers");
  const [floorAngle, setFloorAngle] = useState<FloorCameraAngle>("isometric");
  const [lightingMode, setLightingMode] = useState<LightingMode>("sunset");

  const [selectedTower, setSelectedTower] = useState<TowerId>("north");
  const [selectedLevel, setSelectedLevel] = useState<number | null>(10);
  const [hoveredFloor, setHoveredFloor] = useState<{
    tower: TowerId;
    level: number;
  } | null>(null);
  const [transitionTrigger, setTransitionTrigger] = useState(0);

  const [selectedUnitId, setSelectedUnitId] = useState<string | null>(null);
  const [hoveredUnitId, setHoveredUnitId] = useState<string | null>(null);
  const [mobileFloorDrawerOpen, setMobileFloorDrawerOpen] = useState(false);
  const [availableOnly, setAvailableOnly] = useState(false);

  const [planModalUnit, setPlanModalUnit] = useState<ApartmentUnit | null>(null);
  const [tourOpen, setTourOpen] = useState(false);
  const [tourUnit, setTourUnit] = useState<ApartmentUnit | null>(null);
  const [aboutOpen, setAboutOpen] = useState(false);
  const [contactOpen, setContactOpen] = useState(false);
  const [contactResidence, setContactResidence] = useState<string | undefined>(
    undefined
  );

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key !== "Escape") return;
      if (tourOpen) {
        setTourOpen(false);
      } else if (planModalUnit) {
        setPlanModalUnit(null);
      } else if (contactOpen) {
        setContactOpen(false);
      } else if (aboutOpen) {
        setAboutOpen(false);
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [tourOpen, planModalUnit, contactOpen, aboutOpen]);

  const towerFloors = useMemo(() => {
    const all = getAllFloorsForTower(selectedTower);
    return availableOnly ? all.filter((fl) => fl.availableCount > 0) : all;
  }, [selectedTower, availableOnly]);

  const activeFloor = useMemo(() => {
    if (selectedLevel === null) return null;
    const clamped = Math.min(
      Math.max(selectedLevel, TOWERS[selectedTower].minLevel),
      TOWERS[selectedTower].maxLevel
    );
    return getFloorData(selectedTower, clamped);
  }, [selectedTower, selectedLevel]);

  const activeUnit: ApartmentUnit | null = useMemo(() => {
    if (!activeFloor) return null;
    const targetId = hoveredUnitId ?? selectedUnitId;
    if (!targetId) return activeFloor.units[0] ?? null;
    return activeFloor.units.find((u) => u.id === targetId) ?? null;
  }, [activeFloor, hoveredUnitId, selectedUnitId]);

  const handleSelectFloor = (tower: TowerId, level: number) => {
    setSelectedTower(tower);
    setSelectedLevel(level);
    setSelectedUnitId(null);
    setHoveredUnitId(null);
    setTransitionTrigger((n) => n + 1);
  };

  const handleEnterFloorView = () => {
    if (!activeFloor) return;
    setSelectedUnitId(activeFloor.units[0]?.id ?? null);
    setHoveredUnitId(null);
    setFloorAngle("isometric");
    setViewMode("floor");
    setMobileFloorDrawerOpen(false);
    setTransitionTrigger((n) => n + 1);
  };

  const handleBackToTowers = () => {
    setViewMode("towers");
    setHoveredUnitId(null);
    setTransitionTrigger((n) => n + 1);
  };

  const handleResetHeroCamera = () => {
    setSelectedLevel(null);
    setViewMode("towers");
    setTransitionTrigger((n) => n + 1);
  };

  const openContactFor = (residenceLabel?: string) => {
    setContactResidence(residenceLabel);
    setContactOpen(true);
  };

  const openTourFor = (unit: ApartmentUnit | null) => {
    setPlanModalUnit(null);
    setTourUnit(unit);
    setTourOpen(true);
  };

  const statusPillStyle = (status: ApartmentUnit["status"]) =>
    status === "Available"
      ? "border-emerald-400/40 bg-emerald-500/15 text-emerald-300"
      : status === "Reserved"
        ? "border-amber-400/40 bg-amber-500/15 text-amber-300"
        : "border-zinc-500/40 bg-zinc-500/15 text-zinc-300";

  return (
    <main className="relative h-screen w-screen overflow-hidden bg-[#0b0d11] select-none">
      <LoadingOverlay ready={sceneReady} />

      {/* Persistent Full-Screen 3D Canvas */}
      <div className="absolute inset-0">
        <ArchitecturalCanvas
          viewMode={viewMode}
          floorAngle={floorAngle}
          lightingMode={lightingMode}
          selectedTower={selectedTower}
          selectedLevel={selectedLevel}
          hoveredFloor={hoveredFloor}
          currentFloor={activeFloor}
          selectedUnitId={selectedUnitId}
          hoveredUnitId={hoveredUnitId}
          transitionTrigger={transitionTrigger}
          onHoverFloor={setHoveredFloor}
          onSelectFloor={handleSelectFloor}
          onHoverUnit={setHoveredUnitId}
          onSelectUnit={(unit) => setSelectedUnitId(unit.id)}
          onReady={() => setSceneReady(true)}
        />
      </div>

      {/* Top Navigation & Project Hero Header */}
      <header className="pointer-events-none absolute inset-x-0 top-0 z-20 flex flex-wrap items-start justify-between gap-4 bg-gradient-to-b from-[#080a0e]/85 via-[#080a0e]/45 to-transparent px-4 pb-10 pt-4 sm:px-8 sm:pt-6">
        {/* Brand Identity + One-Line Tagline */}
        <div className="pointer-events-auto max-w-xl">
          <div className="flex items-center gap-2.5">
            <span className="inline-block h-[1px] w-7 bg-[#c8a46b]" />
            <span className="text-[10px] font-medium uppercase tracking-[0.3em] text-[#c8a46b]">
              {PROJECT_INFO.location}
            </span>
          </div>
          <h1 className="font-serif-display mt-1 text-2xl font-medium tracking-[0.06em] text-[#f4efe6] drop-shadow sm:text-4xl">
            {PROJECT_INFO.name}
          </h1>
          <p className="mt-0.5 text-xs text-[#e2ddd3]/85 sm:text-sm">
            {PROJECT_INFO.tagline}
          </p>
        </div>

        {/* Top Menu + Lighting Mode Switch + Book Viewing CTA */}
        <div className="pointer-events-auto flex flex-wrap items-center gap-2 sm:gap-3">
          {/* Day / Sunset / Night Switch */}
          <div
            className="flex items-center rounded-full border border-white/15 bg-[#0d1016]/80 p-1 backdrop-blur-md"
            role="group"
            aria-label="Scene Lighting Mode"
          >
            {(
              [
                { id: "day", label: "Day", Icon: Sun },
                { id: "sunset", label: "Sunset", Icon: Sunrise },
                { id: "night", label: "Night", Icon: Moon },
              ] as const
            ).map(({ id, label, Icon }) => {
              const active = lightingMode === id;
              return (
                <button
                  key={id}
                  type="button"
                  onClick={() => setLightingMode(id)}
                  title={`${label} lighting`}
                  className={`flex items-center gap-1.5 rounded-full px-2.5 py-1.5 text-[11px] font-medium transition cursor-pointer ${
                    active
                      ? "bg-[#c8a46b] text-[#0b0d11]"
                      : "text-[#d6d0c4] hover:text-white"
                  }`}
                >
                  <Icon className="h-3.5 w-3.5" />
                  <span className="hidden lg:inline">{label}</span>
                </button>
              );
            })}
          </div>

          <nav className="flex items-center gap-1 rounded-full border border-white/15 bg-[#0d1016]/80 px-2 py-1 backdrop-blur-md">
            <button
              type="button"
              onClick={() => setAboutOpen(true)}
              className="rounded-full px-3 py-1.5 text-xs font-medium text-[#e2ddd3] transition hover:bg-white/10 hover:text-white cursor-pointer"
            >
              About
            </button>
            <button
              type="button"
              onClick={() => openTourFor(activeUnit)}
              className="hidden rounded-full px-3 py-1.5 text-xs font-medium text-[#e2ddd3] transition hover:bg-white/10 hover:text-white sm:inline-flex items-center gap-1.5 cursor-pointer"
            >
              <Eye className="h-3.5 w-3.5 text-[#c8a46b]" />
              360° Tour
            </button>
            <button
              type="button"
              onClick={() => openContactFor(undefined)}
              className="rounded-full px-3 py-1.5 text-xs font-medium text-[#e2ddd3] transition hover:bg-white/10 hover:text-white cursor-pointer"
            >
              Contact
            </button>
          </nav>

          <button
            type="button"
            onClick={() =>
              openContactFor(
                activeUnit
                  ? `${activeUnit.towerName} · ${activeUnit.unitNumber} (${activeUnit.type})`
                  : undefined
              )
            }
            className="flex items-center gap-2 rounded-full bg-[#c8a46b] px-4 py-2.5 text-xs font-semibold tracking-wide text-[#0b0d11] shadow-lg transition hover:bg-[#d9b87e] cursor-pointer sm:px-5"
          >
            <CalendarCheck className="h-3.5 w-3.5" />
            <span>Book a viewing</span>
          </button>
        </div>
      </header>

      {/* TOWERS / FLOOR PICKER HUD */}
      {viewMode === "towers" && (
        <>
          {/* Desktop Side Floor Picker */}
          <aside className="pointer-events-auto absolute bottom-6 left-6 top-32 z-20 hidden w-72 flex-col overflow-hidden rounded-2xl border border-white/12 bg-[#0d1016]/82 shadow-2xl backdrop-blur-xl md:flex">
            <div className="border-b border-white/10 p-4">
              <div className="flex items-center justify-between">
                <span className="text-[10px] font-semibold uppercase tracking-[0.24em] text-[#c8a46b]">
                  Floor Explorer
                </span>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setAvailableOnly((v) => !v)}
                    className={`rounded-full border px-2 py-0.5 text-[10px] font-medium transition cursor-pointer ${
                      availableOnly
                        ? "border-[#c8a46b] bg-[#c8a46b]/20 text-[#e6c994]"
                        : "border-white/15 text-[#9da3ae] hover:text-[#f4efe6]"
                    }`}
                  >
                    Available
                  </button>
                  <button
                    type="button"
                    onClick={handleResetHeroCamera}
                    title="Reset 3D Orbit"
                    className="flex items-center gap-1 text-[11px] text-[#9da3ae] transition hover:text-[#f4efe6] cursor-pointer"
                  >
                    <RotateCcw className="h-3 w-3" />
                    Reset
                  </button>
                </div>
              </div>

              {/* Tower Switch */}
              <div className="mt-3 grid grid-cols-2 gap-1.5 rounded-xl bg-black/40 p-1">
                {(["north", "south"] as const).map((tId) => {
                  const active = selectedTower === tId;
                  return (
                    <button
                      key={tId}
                      type="button"
                      onClick={() => {
                        const maxLvl = TOWERS[tId].maxLevel;
                        const nextLevel =
                          selectedLevel !== null
                            ? Math.min(selectedLevel, maxLvl)
                            : 10;
                        handleSelectFloor(tId, nextLevel);
                      }}
                      className={`rounded-lg py-1.5 text-xs font-medium transition cursor-pointer ${
                        active
                          ? "bg-[#c8a46b] text-[#0b0d11]"
                          : "text-[#b9b2a7] hover:text-white"
                      }`}
                    >
                      {TOWERS[tId].name}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Scrollable Floor List */}
            <div className="flex-1 overflow-y-auto p-2.5 space-y-1">
              {towerFloors.map((fl) => {
                const isSelected =
                  selectedTower === fl.tower && selectedLevel === fl.level;
                const isHovered =
                  hoveredFloor?.tower === fl.tower &&
                  hoveredFloor?.level === fl.level;

                return (
                  <button
                    key={fl.id}
                    type="button"
                    onMouseEnter={() =>
                      setHoveredFloor({ tower: fl.tower, level: fl.level })
                    }
                    onMouseLeave={() => setHoveredFloor(null)}
                    onClick={() => handleSelectFloor(fl.tower, fl.level)}
                    className={`flex w-full items-center justify-between rounded-xl border px-3 py-2 text-left transition cursor-pointer ${
                      isSelected
                        ? "border-[#c8a46b]/70 bg-[#c8a46b]/18 text-[#f4efe6]"
                        : isHovered
                          ? "border-white/20 bg-white/10 text-[#f4efe6]"
                          : "border-transparent bg-transparent text-[#c8c2b7] hover:bg-white/5"
                    }`}
                  >
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="text-xs font-semibold">
                          {fl.label}
                        </span>
                        {fl.tower === "north" && fl.level >= 19 && (
                          <span className="rounded bg-[#c8a46b]/25 px-1.5 py-0.5 text-[9px] uppercase tracking-wider text-[#e6c994]">
                            Penthouse
                          </span>
                        )}
                      </div>
                      <span className="text-[10px] text-[#9da3ae]">
                        {fl.units.length} Residences · {fl.elevationLabel}
                      </span>
                    </div>

                    <span
                      className={`text-[10px] font-medium ${
                        fl.availableCount > 0
                          ? "text-emerald-300"
                          : "text-zinc-400"
                      }`}
                    >
                      {fl.availableCount} avail
                    </span>
                  </button>
                );
              })}
            </div>
          </aside>

          {/* Selected Floor Summary Card (Bottom-Right on Desktop, Bottom Sheet on Mobile) */}
          {activeFloor && (
            <div className="pointer-events-auto absolute bottom-5 right-4 left-4 z-20 md:left-auto md:bottom-6 md:right-6 md:w-80">
              <div className="rounded-2xl border border-[#c8a46b]/35 bg-[#0d1016]/90 p-4 shadow-2xl backdrop-blur-xl sm:p-5">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <p className="text-[10px] font-semibold uppercase tracking-[0.24em] text-[#c8a46b]">
                      {activeFloor.towerName} · {activeFloor.elevationLabel}
                    </p>
                    <h2 className="font-serif-display mt-0.5 text-2xl font-medium text-[#f4efe6]">
                      {activeFloor.label}
                    </h2>
                  </div>

                  <button
                    type="button"
                    onClick={() => setMobileFloorDrawerOpen((v) => !v)}
                    className="flex items-center gap-1 rounded-full border border-white/15 bg-white/5 px-2.5 py-1 text-[11px] text-[#d6d0c4] md:hidden cursor-pointer"
                  >
                    <SlidersHorizontal className="h-3 w-3 text-[#c8a46b]" />
                    Levels
                  </button>
                </div>

                <div className="mt-3 flex flex-wrap gap-1.5">
                  {activeFloor.units.map((u) => (
                    <span
                      key={u.id}
                      className="rounded-md border border-white/10 bg-white/[0.04] px-2 py-0.5 text-[10px] text-[#d6d0c4]"
                    >
                      {u.type}
                    </span>
                  ))}
                </div>

                <div className="mt-4 flex items-center gap-2">
                  <button
                    type="button"
                    onClick={handleEnterFloorView}
                    className="flex flex-1 items-center justify-center gap-2 rounded-xl bg-[#c8a46b] px-4 py-2.5 text-xs font-semibold text-[#0b0d11] transition hover:bg-[#d9b87e] cursor-pointer"
                  >
                    <Layers className="h-4 w-4" />
                    View floor plan
                    <ChevronRight className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* Mobile Floor Drawer */}
          {mobileFloorDrawerOpen && (
            <div className="pointer-events-auto fixed inset-x-3 bottom-40 z-30 max-h-[48vh] overflow-hidden rounded-2xl border border-white/15 bg-[#0d1016]/95 p-4 shadow-2xl backdrop-blur-xl md:hidden">
              <div className="mb-3 flex items-center justify-between">
                <span className="text-xs font-semibold uppercase tracking-widest text-[#c8a46b]">
                  Select Tower & Level
                </span>
                <button
                  type="button"
                  onClick={() => setMobileFloorDrawerOpen(false)}
                  className="text-[#9da3ae]"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
              <div className="mb-3 grid grid-cols-2 gap-2">
                {(["north", "south"] as const).map((tId) => (
                  <button
                    key={tId}
                    type="button"
                    onClick={() =>
                      handleSelectFloor(
                        tId,
                        Math.min(selectedLevel ?? 10, TOWERS[tId].maxLevel)
                      )
                    }
                    className={`rounded-lg py-1.5 text-xs font-medium ${
                      selectedTower === tId
                        ? "bg-[#c8a46b] text-[#0b0d11]"
                        : "bg-white/5 text-[#d6d0c4]"
                    }`}
                  >
                    {TOWERS[tId].name}
                  </button>
                ))}
              </div>
              <div className="grid max-h-52 grid-cols-3 gap-1.5 overflow-y-auto">
                {towerFloors.map((fl) => (
                  <button
                    key={fl.id}
                    type="button"
                    onClick={() => {
                      handleSelectFloor(fl.tower, fl.level);
                      setMobileFloorDrawerOpen(false);
                    }}
                    className={`rounded-lg border px-2 py-2 text-xs ${
                      selectedLevel === fl.level && selectedTower === fl.tower
                        ? "border-[#c8a46b] bg-[#c8a46b]/20 text-[#f4efe6]"
                        : "border-white/10 bg-white/5 text-[#b9b2a7]"
                    }`}
                  >
                    {fl.label}
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Subtle Orbit Instruction */}
          <div className="pointer-events-none fixed bottom-6 left-1/2 z-10 hidden -translate-x-1/2 rounded-full border border-white/10 bg-[#0d1016]/65 px-4 py-1.5 text-[11px] text-[#d6d0c4] backdrop-blur-md lg:block">
            Drag to orbit 3D towers · Scroll to zoom · Click any floor to
            highlight
          </div>
        </>
      )}

      {/* FLOOR VIEW HUD */}
      {viewMode === "floor" && activeFloor && (
        <>
          {/* Back & Camera Angle Bar */}
          <div className="pointer-events-auto absolute left-4 top-28 z-20 flex flex-wrap items-center gap-2 sm:left-8 sm:top-28">
            <button
              type="button"
              onClick={handleBackToTowers}
              className="flex items-center gap-2 rounded-full border border-white/15 bg-[#0d1016]/85 px-4 py-2 text-xs font-medium text-[#f4efe6] backdrop-blur-md transition hover:border-[#c8a46b] cursor-pointer"
            >
              <ArrowLeft className="h-3.5 w-3.5 text-[#c8a46b]" />
              Back to Towers
            </button>

            <div className="flex items-center rounded-full border border-white/15 bg-[#0d1016]/85 p-1 backdrop-blur-md">
              {(
                [
                  { id: "isometric", label: "3D Cutaway" },
                  { id: "topdown", label: "Top-Down" },
                ] as const
              ).map(({ id, label }) => (
                <button
                  key={id}
                  type="button"
                  onClick={() => {
                    setFloorAngle(id);
                    setTransitionTrigger((n) => n + 1);
                  }}
                  className={`rounded-full px-3 py-1 text-[11px] font-medium transition cursor-pointer ${
                    floorAngle === id
                      ? "bg-[#c8a46b] text-[#0b0d11]"
                      : "text-[#d6d0c4] hover:text-white"
                  }`}
                >
                  {label}
                </button>
              ))}
            </div>
          </div>

          {/* Quick Apartment Selector Strip (Left on Desktop) */}
          <aside className="pointer-events-auto absolute left-4 top-40 z-20 hidden w-64 rounded-2xl border border-white/12 bg-[#0d1016]/85 p-3.5 shadow-2xl backdrop-blur-xl md:block sm:left-8">
            <p className="text-[10px] font-semibold uppercase tracking-[0.24em] text-[#c8a46b]">
              {activeFloor.towerName} · {activeFloor.label}
            </p>
            <p className="mt-0.5 text-xs text-[#9da3ae]">
              Hover or tap an apartment in 3D
            </p>

            <div className="mt-3 space-y-1.5">
              {activeFloor.units.map((u) => {
                const selected = activeUnit?.id === u.id;
                return (
                  <button
                    key={u.id}
                    type="button"
                    onMouseEnter={() => setHoveredUnitId(u.id)}
                    onMouseLeave={() => setHoveredUnitId(null)}
                    onClick={() => setSelectedUnitId(u.id)}
                    className={`flex w-full items-center justify-between rounded-xl border px-3 py-2 text-left transition cursor-pointer ${
                      selected
                        ? "border-[#c8a46b] bg-[#c8a46b]/18 text-[#f4efe6]"
                        : "border-white/10 bg-white/[0.03] text-[#d6d0c4] hover:border-white/25"
                    }`}
                  >
                    <div>
                      <p className="text-xs font-semibold">{u.unitNumber}</p>
                      <p className="text-[10px] text-[#9da3ae]">{u.type}</p>
                    </div>
                    <span
                      className={`rounded-full border px-2 py-0.5 text-[10px] ${statusPillStyle(
                        u.status
                      )}`}
                    >
                      {u.status}
                    </span>
                  </button>
                );
              })}
            </div>
          </aside>

          {/* Apartment Detail Hover / Tap Card */}
          {activeUnit && (
            <div className="pointer-events-auto absolute bottom-5 left-4 right-4 z-20 md:left-auto md:bottom-6 md:right-8 md:w-[360px]">
              <div className="rounded-2xl border border-[#c8a46b]/40 bg-[#0d1016]/92 p-4 shadow-2xl backdrop-blur-xl sm:p-5">
                {/* Mobile quick residence pills */}
                <div className="mb-3 flex gap-1.5 overflow-x-auto pb-1 md:hidden">
                  {activeFloor.units.map((u) => (
                    <button
                      key={u.id}
                      type="button"
                      onClick={() => setSelectedUnitId(u.id)}
                      className={`whitespace-nowrap rounded-full border px-2.5 py-1 text-[11px] font-medium ${
                        activeUnit.id === u.id
                          ? "border-[#c8a46b] bg-[#c8a46b] text-[#0b0d11]"
                          : "border-white/15 bg-white/5 text-[#d6d0c4]"
                      }`}
                    >
                      {u.unitNumber.replace("Residence ", "")}
                    </button>
                  ))}
                </div>

                <div className="flex items-start justify-between gap-2">
                  <div>
                    <p className="text-[10px] font-semibold uppercase tracking-[0.22em] text-[#c8a46b]">
                      {activeUnit.unitNumber} · {activeUnit.collectionName}
                    </p>
                    <h3 className="font-serif-display mt-0.5 text-2xl font-medium text-[#f4efe6]">
                      {activeUnit.type}
                    </h3>
                  </div>

                  <span
                    className={`rounded-full border px-2.5 py-0.5 text-[11px] font-medium ${statusPillStyle(
                      activeUnit.status
                    )}`}
                  >
                    {activeUnit.status}
                  </span>
                </div>

                <div className="mt-3 grid grid-cols-3 gap-2 rounded-xl border border-white/10 bg-white/[0.03] p-2.5 text-xs">
                  <div>
                    <span className="flex items-center gap-1 text-[10px] text-[#9da3ae]">
                      <Maximize2 className="h-3 w-3 text-[#c8a46b]" />
                      Area
                    </span>
                    <p className="mt-0.5 font-semibold text-[#f4efe6]">
                      {activeUnit.areaSqFt.toLocaleString()} sf
                    </p>
                  </div>
                  <div>
                    <span className="flex items-center gap-1 text-[10px] text-[#9da3ae]">
                      <BedDouble className="h-3 w-3 text-[#c8a46b]" />
                      Beds
                    </span>
                    <p className="mt-0.5 font-semibold text-[#f4efe6]">
                      {activeUnit.bedrooms} Bed
                    </p>
                  </div>
                  <div>
                    <span className="flex items-center gap-1 text-[10px] text-[#9da3ae]">
                      <Bath className="h-3 w-3 text-[#c8a46b]" />
                      Baths
                    </span>
                    <p className="mt-0.5 font-semibold text-[#f4efe6]">
                      {activeUnit.bathrooms} Bath
                    </p>
                  </div>
                </div>

                <div className="mt-2.5 flex items-center justify-between text-xs text-[#b9b2a7]">
                  <span className="flex items-center gap-1.5">
                    <Building2 className="h-3.5 w-3.5 text-[#c8a46b]" />
                    {activeUnit.balconyLabel}
                  </span>
                  <span className="font-semibold text-[#e6c994]">
                    {activeUnit.priceDisplay}
                  </span>
                </div>

                <div className="mt-4 flex gap-2">
                  <button
                    type="button"
                    onClick={() => setPlanModalUnit(activeUnit)}
                    className="flex flex-1 items-center justify-center gap-1.5 rounded-xl bg-[#c8a46b] px-4 py-2.5 text-xs font-semibold text-[#0b0d11] transition hover:bg-[#d9b87e] cursor-pointer"
                  >
                    Open Floor Plan
                    <ChevronRight className="h-3.5 w-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => openTourFor(activeUnit)}
                    title="360° Room Tour"
                    className="flex items-center justify-center gap-1.5 rounded-xl border border-white/15 bg-white/5 px-3.5 py-2.5 text-xs font-medium text-[#f4efe6] transition hover:border-[#c8a46b] cursor-pointer"
                  >
                    <Eye className="h-4 w-4 text-[#c8a46b]" />
                    360°
                  </button>
                </div>
              </div>
            </div>
          )}
        </>
      )}

      {/* Modals */}
      <ApartmentPlanModal
        unit={planModalUnit}
        onClose={() => setPlanModalUnit(null)}
        onOpenTour={(u) => openTourFor(u)}
        onBookViewing={(u) => {
          setPlanModalUnit(null);
          openContactFor(
            `${u.towerName} · ${u.unitNumber} (${u.type} · ${u.areaSqFt.toLocaleString()} sq ft)`
          );
        }}
      />

      <RoomTour360Modal
        isOpen={tourOpen}
        unit={tourUnit}
        onClose={() => setTourOpen(false)}
        onBookViewing={(u) => {
          setTourOpen(false);
          openContactFor(
            u ? `${u.towerName} · ${u.unitNumber} (${u.type})` : undefined
          );
        }}
      />

      <AboutModal
        isOpen={aboutOpen}
        onClose={() => setAboutOpen(false)}
        onBookViewing={() => openContactFor(undefined)}
      />

      <ContactModal
        isOpen={contactOpen}
        initialResidence={contactResidence}
        onClose={() => setContactOpen(false)}
      />
    </main>
  );
}
