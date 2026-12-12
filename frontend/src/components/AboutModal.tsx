"use client";

import { Building2, Compass, ShieldCheck, Sparkles, Waves, X } from "lucide-react";
import { PROJECT_INFO } from "@/data/residences";

interface AboutModalProps {
  isOpen: boolean;
  onClose: () => void;
  onBookViewing: () => void;
}

const HIGHLIGHTS = [
  {
    icon: Building2,
    title: "Twin Sculpted Towers",
    detail:
      "20-story North Tower and 15-story South Tower unified by a suspended Level 5 glass skybridge lounge and landscaped waterfront podium.",
  },
  {
    icon: Waves,
    title: "Harborfront Sanctuary",
    detail:
      "Private infinity reflection pool, manicured sculpture gardens, porte-cochère valet arrival, and 24-hour residential concierge.",
  },
  {
    icon: Sparkles,
    title: "Bespoke Materiality",
    detail:
      "Honed Roman travertine islands, wide-plank European white oak, fluted walnut millwork, and acoustic triple-pane curtain-wall glazing.",
  },
  {
    icon: ShieldCheck,
    title: "Pre-Completion Advantage",
    detail:
      "Estimated delivery Q4 2028 with customizable finish palettes and direct private appointments at our Sovereign Quay sales gallery.",
  },
];

export function AboutModal({
  isOpen,
  onClose,
  onBookViewing,
}: AboutModalProps) {
  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-3 backdrop-blur-md sm:p-6"
      role="dialog"
      aria-modal="true"
      aria-label={`About ${PROJECT_INFO.name}`}
    >
      <div className="relative max-h-[90vh] w-full max-w-3xl overflow-y-auto rounded-2xl border border-white/12 bg-[#101319] p-6 shadow-2xl sm:p-9">
        <button
          type="button"
          onClick={onClose}
          aria-label="Close about dialog"
          className="absolute right-4 top-4 flex h-9 w-9 items-center justify-center rounded-full border border-white/15 bg-[#0b0d11] text-[#f4efe6] transition hover:border-[#c8a46b] hover:text-[#c8a46b] cursor-pointer"
        >
          <X className="h-4 w-4" />
        </button>

        <p className="text-[11px] uppercase tracking-[0.28em] text-[#c8a46b]">
          Architectural Monograph
        </p>
        <h2 className="font-serif-display mt-2 text-3xl font-medium text-[#f4efe6] sm:text-4xl">
          {PROJECT_INFO.name}
        </h2>
        <p className="mt-3 text-sm leading-relaxed text-[#b9b2a7]">
          Conceived by {PROJECT_INFO.architects} for {PROJECT_INFO.developer},
          Aurelia Residences reimagines waterfront sky living as two light-filled
          glass towers poised above landscaped travertine terraces at{" "}
          {PROJECT_INFO.location}.
        </p>

        <div className="mt-6 grid gap-4 sm:grid-cols-2">
          {HIGHLIGHTS.map((item) => {
            const Icon = item.icon;
            return (
              <div
                key={item.title}
                className="rounded-xl border border-white/10 bg-white/[0.03] p-4"
              >
                <div className="flex items-center gap-2 text-sm font-medium text-[#f4efe6]">
                  <Icon className="h-4 w-4 text-[#c8a46b]" />
                  {item.title}
                </div>
                <p className="mt-2 text-xs leading-relaxed text-[#9da3ae]">
                  {item.detail}
                </p>
              </div>
            );
          })}
        </div>

        <div className="mt-7 flex flex-wrap items-center justify-between gap-4 border-t border-white/10 pt-5">
          <div className="flex items-center gap-2 text-xs text-[#9da3ae]">
            <Compass className="h-4 w-4 text-[#c8a46b]" />
            <span>
              Completion: <strong className="text-[#f4efe6]">{PROJECT_INFO.completion}</strong>
            </span>
          </div>

          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={onClose}
              className="rounded-xl border border-white/15 px-4 py-2 text-xs font-medium text-[#d6d0c4] transition hover:border-white/35 cursor-pointer"
            >
              Back to 3D Model
            </button>
            <button
              type="button"
              onClick={() => {
                onClose();
                onBookViewing();
              }}
              className="rounded-xl bg-[#c8a46b] px-5 py-2 text-xs font-semibold text-[#0b0d11] transition hover:bg-[#d9b87e] cursor-pointer"
            >
              Book a Viewing
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
