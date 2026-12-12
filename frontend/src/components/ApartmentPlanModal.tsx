"use client";

import {
  Bath,
  BedDouble,
  CalendarCheck,
  Compass,
  Eye,
  Layers,
  Maximize2,
  Sun,
  X,
} from "lucide-react";
import type { ApartmentUnit } from "@/data/residences";

interface ApartmentPlanModalProps {
  unit: ApartmentUnit | null;
  onClose: () => void;
  onOpenTour: (unit: ApartmentUnit) => void;
  onBookViewing: (unit: ApartmentUnit) => void;
}

const ROOM_FILLS: Record<string, { fill: string; stroke: string; badge: string }> = {
  living: {
    fill: "rgba(200, 164, 107, 0.14)",
    stroke: "#c8a46b",
    badge: "#e6c994",
  },
  kitchen: {
    fill: "rgba(218, 198, 162, 0.11)",
    stroke: "#b8a079",
    badge: "#dfd0b4",
  },
  bedroom: {
    fill: "rgba(130, 160, 190, 0.12)",
    stroke: "#7c9ab8",
    badge: "#b3cde6",
  },
  bath: {
    fill: "rgba(145, 190, 185, 0.12)",
    stroke: "#79aba5",
    badge: "#a9d6d0",
  },
  balcony: {
    fill: "rgba(92, 166, 134, 0.12)",
    stroke: "#66ab8b",
    badge: "#9bd6ba",
  },
  utility: {
    fill: "rgba(255, 255, 255, 0.04)",
    stroke: "#626a78",
    badge: "#9da3ae",
  },
};

export function ApartmentPlanModal({
  unit,
  onClose,
  onOpenTour,
  onBookViewing,
}: ApartmentPlanModalProps) {
  if (!unit) return null;

  const statusClasses =
    unit.status === "Available"
      ? "border-emerald-400/40 bg-emerald-500/15 text-emerald-300"
      : unit.status === "Reserved"
        ? "border-amber-400/40 bg-amber-500/15 text-amber-300"
        : "border-zinc-500/40 bg-zinc-500/15 text-zinc-300";

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-3 backdrop-blur-md sm:p-6"
      role="dialog"
      aria-modal="true"
      aria-label={`Floor plan for ${unit.unitNumber}`}
    >
      <div className="relative flex max-h-[92vh] w-full max-w-6xl flex-col overflow-hidden rounded-2xl border border-white/12 bg-[#101319] shadow-2xl lg:flex-row">
        {/* Close Button */}
        <button
          type="button"
          onClick={onClose}
          aria-label="Close floor plan"
          className="absolute right-4 top-4 z-20 flex h-10 w-10 items-center justify-center rounded-full border border-white/15 bg-[#0b0d11]/85 text-[#f4efe6] transition hover:border-[#c8a46b] hover:text-[#c8a46b] cursor-pointer"
        >
          <X className="h-4 w-4" />
        </button>

        {/* Left: Detailed CAD / Blueprint SVG Plan */}
        <div className="flex flex-1 flex-col justify-between border-b border-white/10 bg-[#0b0e14] p-4 sm:p-7 lg:border-b-0 lg:border-r">
          <div className="mb-3 flex flex-wrap items-center justify-between gap-2 pr-10">
            <div>
              <p className="text-[11px] uppercase tracking-[0.24em] text-[#c8a46b]">
                Architectural Floor Plan · {unit.towerName}
              </p>
              <h2 className="font-serif-display text-2xl font-medium text-[#f4efe6] sm:text-3xl">
                {unit.unitNumber} — {unit.collectionName}
              </h2>
            </div>

            <div className="flex items-center gap-2 rounded-full border border-white/10 bg-white/5 px-3 py-1.5 text-xs text-[#d6d0c4]">
              <Compass className="h-3.5 w-3.5 text-[#c8a46b]" />
              <span>{unit.exposure}</span>
            </div>
          </div>

          {/* Architectural Blueprint Canvas */}
          <div className="relative flex flex-1 items-center justify-center overflow-hidden rounded-xl border border-[#c8a46b]/20 bg-[#080b10] p-2 sm:p-4">
            <svg
              viewBox="0 0 750 520"
              className="h-auto max-h-[52vh] w-full select-none"
              role="img"
              aria-label={`Detailed architectural layout for ${unit.unitNumber}`}
            >
              <defs>
                <pattern
                  id="archGrid"
                  width="25"
                  height="25"
                  patternUnits="userSpaceOnUse"
                >
                  <path
                    d="M 25 0 L 0 0 0 25"
                    fill="none"
                    stroke="rgba(200,164,107,0.07)"
                    strokeWidth="0.7"
                  />
                </pattern>
              </defs>

              {/* Blueprint grid backdrop */}
              <rect x="0" y="0" width="750" height="520" fill="url(#archGrid)" />

              {/* Outer structural perimeter */}
              <rect
                x="34"
                y="34"
                width="682"
                height="452"
                fill="none"
                stroke="#c8a46b"
                strokeWidth="2.4"
                strokeOpacity="0.65"
              />

              {/* Room polygons + labels */}
              {unit.rooms.map((room) => {
                const style = ROOM_FILLS[room.kind] ?? ROOM_FILLS.utility;
                const cx = room.x + room.w / 2;
                const cy = room.y + room.h / 2;
                const isCompact = room.w < 115 || room.h < 85;

                return (
                  <g key={room.id}>
                    <rect
                      x={room.x}
                      y={room.y}
                      width={room.w}
                      height={room.h}
                      fill={style.fill}
                      stroke={style.stroke}
                      strokeWidth="1.5"
                      strokeDasharray={
                        room.kind === "balcony" ? "6 4" : undefined
                      }
                    />

                    {/* Subtle architectural furniture outlines inside key rooms */}
                    {room.kind === "living" && (
                      <g opacity="0.28" stroke="#f4efe6" fill="none">
                        <rect
                          x={room.x + 28}
                          y={room.y + 34}
                          width={110}
                          height={44}
                          rx="4"
                        />
                        <rect
                          x={room.x + 48}
                          y={room.y + 92}
                          width={70}
                          height={28}
                          rx="2"
                        />
                        <circle
                          cx={room.x + room.w - 64}
                          cy={room.y + room.h / 2}
                          r="26"
                        />
                      </g>
                    )}

                    {room.kind === "kitchen" && (
                      <g opacity="0.32" stroke="#e6c994" fill="none">
                        <rect
                          x={room.x + 24}
                          y={room.y + room.h / 2 - 16}
                          width={room.w - 48}
                          height={32}
                          rx="2"
                        />
                      </g>
                    )}

                    {room.kind === "bedroom" && (
                      <g opacity="0.28" stroke="#b3cde6" fill="none">
                        <rect
                          x={room.x + room.w / 2 - 34}
                          y={room.y + 20}
                          width={68}
                          height={78}
                          rx="3"
                        />
                      </g>
                    )}

                    {/* Room Title */}
                    <text
                      x={cx}
                      y={cy - (isCompact ? 4 : 7)}
                      textAnchor="middle"
                      fill={style.badge}
                      fontSize={isCompact ? "9.5" : "11.5"}
                      fontWeight="600"
                      letterSpacing="0.8"
                    >
                      {room.label.toUpperCase()}
                    </text>

                    {/* Dimensions */}
                    <text
                      x={cx}
                      y={cy + (isCompact ? 9 : 11)}
                      textAnchor="middle"
                      fill="rgba(244, 239, 230, 0.7)"
                      fontSize={isCompact ? "8.5" : "10"}
                    >
                      {room.dimensions}
                    </text>
                  </g>
                );
              })}

              {/* Parametric doorway swing arcs derived from each unit's bedroom/bath rooms */}
              {unit.rooms
                .filter((r) => r.kind === "bedroom" || r.kind === "bath")
                .slice(0, 3)
                .map((room) => (
                  <path
                    key={`door-${room.id}`}
                    d={`M ${room.x + 12} ${room.y} A 22 22 0 0 0 ${room.x + 34} ${room.y + 22}`}
                    fill="none"
                    stroke="#c8a46b"
                    strokeWidth="1"
                    strokeOpacity="0.6"
                  />
                ))}

              {/* Scale Bar & North Arrow */}
              <g transform="translate(42, 496)">
                <line
                  x1="0"
                  y1="0"
                  x2="96"
                  y2="0"
                  stroke="#c8a46b"
                  strokeWidth="1.5"
                />
                <line
                  x1="0"
                  y1="-4"
                  x2="0"
                  y2="4"
                  stroke="#c8a46b"
                  strokeWidth="1.5"
                />
                <line
                  x1="48"
                  y1="-3"
                  x2="48"
                  y2="3"
                  stroke="#c8a46b"
                  strokeWidth="1.2"
                />
                <line
                  x1="96"
                  y1="-4"
                  x2="96"
                  y2="4"
                  stroke="#c8a46b"
                  strokeWidth="1.5"
                />
                <text x="106" y="4" fill="#9da3ae" fontSize="9.5">
                  SCALE 0 — 5 — 10 FT (NOT TO EXACT CONSTRUCTION SCALE)
                </text>
              </g>
            </svg>
          </div>

          {/* Room Legend */}
          <div className="mt-3 flex flex-wrap items-center gap-4 text-[11px] text-[#9da3ae]">
            <span className="flex items-center gap-1.5">
              <span className="h-2.5 w-2.5 rounded-sm border border-[#c8a46b] bg-[#c8a46b]/20" />
              Living & Kitchen
            </span>
            <span className="flex items-center gap-1.5">
              <span className="h-2.5 w-2.5 rounded-sm border border-[#7c9ab8] bg-[#7c9ab8]/20" />
              Bedrooms
            </span>
            <span className="flex items-center gap-1.5">
              <span className="h-2.5 w-2.5 rounded-sm border border-[#79aba5] bg-[#79aba5]/20" />
              Baths & Spa
            </span>
            <span className="flex items-center gap-1.5">
              <span className="h-2.5 w-2.5 rounded-sm border border-dashed border-[#66ab8b] bg-[#66ab8b]/20" />
              Private Terraces
            </span>
          </div>
        </div>

        {/* Right: Key Numbers & Actions */}
        <div className="flex w-full flex-col justify-between overflow-y-auto p-5 sm:p-7 lg:w-[370px]">
          <div className="space-y-5">
            <div className="flex items-center justify-between">
              <span className="text-xs uppercase tracking-[0.2em] text-[#9da3ae]">
                Level {unit.level} · {unit.type}
              </span>
              <span
                className={`rounded-full border px-3 py-0.5 text-xs font-medium ${statusClasses}`}
              >
                {unit.status}
              </span>
            </div>

            <div>
              <p className="text-xs text-[#9da3ae]">Guide Price</p>
              <p className="font-serif-display text-3xl font-medium text-[#e6c994]">
                {unit.priceDisplay}
              </p>
            </div>

            {/* Key Metrics Grid */}
            <div className="grid grid-cols-2 gap-3">
              <div className="rounded-xl border border-white/10 bg-white/[0.03] p-3">
                <div className="flex items-center gap-1.5 text-[11px] uppercase tracking-wider text-[#9da3ae]">
                  <Maximize2 className="h-3.5 w-3.5 text-[#c8a46b]" />
                  Total Area
                </div>
                <p className="mt-1 text-base font-semibold text-[#f4efe6]">
                  {unit.areaSqFt.toLocaleString()} sq ft
                </p>
                <p className="text-xs text-[#9da3ae]">{unit.areaSqM} m²</p>
              </div>

              <div className="rounded-xl border border-white/10 bg-white/[0.03] p-3">
                <div className="flex items-center gap-1.5 text-[11px] uppercase tracking-wider text-[#9da3ae]">
                  <Layers className="h-3.5 w-3.5 text-[#c8a46b]" />
                  Interior / Terrace
                </div>
                <p className="mt-1 text-base font-semibold text-[#f4efe6]">
                  {unit.interiorSqFt.toLocaleString()} sq ft
                </p>
                <p className="text-xs text-[#9da3ae]">
                  +{unit.balconySqFt} sq ft outdoor
                </p>
              </div>

              <div className="rounded-xl border border-white/10 bg-white/[0.03] p-3">
                <div className="flex items-center gap-1.5 text-[11px] uppercase tracking-wider text-[#9da3ae]">
                  <BedDouble className="h-3.5 w-3.5 text-[#c8a46b]" />
                  Bedrooms
                </div>
                <p className="mt-1 text-base font-semibold text-[#f4efe6]">
                  {unit.bedrooms} {unit.bedrooms === 1 ? "Suite" : "Suites"}
                </p>
              </div>

              <div className="rounded-xl border border-white/10 bg-white/[0.03] p-3">
                <div className="flex items-center gap-1.5 text-[11px] uppercase tracking-wider text-[#9da3ae]">
                  <Bath className="h-3.5 w-3.5 text-[#c8a46b]" />
                  Bathrooms
                </div>
                <p className="mt-1 text-base font-semibold text-[#f4efe6]">
                  {unit.bathrooms} Baths
                </p>
              </div>
            </div>

            <div className="space-y-2 rounded-xl border border-white/10 bg-white/[0.02] p-3.5 text-xs">
              <div className="flex items-center justify-between">
                <span className="text-[#9da3ae]">Outdoor Living</span>
                <span className="font-medium text-[#f4efe6]">
                  {unit.balconyLabel}
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-[#9da3ae]">Ceiling Height</span>
                <span className="font-medium text-[#f4efe6]">
                  {unit.ceilingHeight}
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span className="flex items-center gap-1 text-[#9da3ae]">
                  <Sun className="h-3.5 w-3.5 text-[#c8a46b]" />
                  Orientation
                </span>
                <span className="font-medium text-[#f4efe6]">
                  {unit.exposure}
                </span>
              </div>
            </div>
          </div>

          {/* Primary Actions */}
          <div className="mt-6 flex flex-col gap-2.5">
            <button
              type="button"
              onClick={() => onOpenTour(unit)}
              className="flex w-full items-center justify-center gap-2 rounded-xl border border-[#c8a46b]/60 bg-[#c8a46b]/15 px-4 py-3 text-sm font-medium text-[#f4efe6] transition hover:bg-[#c8a46b]/25 cursor-pointer"
            >
              <Eye className="h-4 w-4 text-[#c8a46b]" />
              Take 360° Room Tour
            </button>

            <button
              type="button"
              onClick={() => onBookViewing(unit)}
              className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#c8a46b] px-4 py-3 text-sm font-semibold text-[#0b0d11] transition hover:bg-[#d9b87e] cursor-pointer"
            >
              <CalendarCheck className="h-4 w-4" />
              Book a Viewing
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
