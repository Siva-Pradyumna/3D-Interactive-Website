"use client";

import { PROJECT_INFO } from "@/data/residences";

interface LoadingOverlayProps {
  ready: boolean;
}

export function LoadingOverlay({ ready }: LoadingOverlayProps) {
  return (
    <div
      className={`fixed inset-0 z-50 flex flex-col items-center justify-center bg-[#090b0f] transition-opacity duration-700 ${
        ready ? "pointer-events-none opacity-0" : "opacity-100"
      }`}
      aria-hidden={ready}
    >
      <div className="flex flex-col items-center text-center px-6">
        <div className="mb-5 h-12 w-12 rounded-full border border-[#c8a46b]/30 border-t-[#c8a46b] animate-spin" />
        <p className="text-[11px] uppercase tracking-[0.35em] text-[#c8a46b]">
          Architectural Preview
        </p>
        <h1 className="font-serif-display mt-2 text-3xl font-medium tracking-wider text-[#f4efe6] sm:text-4xl">
          {PROJECT_INFO.name}
        </h1>
        <p className="mt-2 text-xs text-[#9da3ae]">
          Preparing interactive 3D waterfront model...
        </p>
      </div>
    </div>
  );
}
