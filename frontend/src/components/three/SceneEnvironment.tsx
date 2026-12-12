"use client";

import { useMemo, useRef } from "react";
import * as THREE from "three";
import { useFrame } from "@react-three/fiber";
import { Environment, Lightformer, Stars } from "@react-three/drei";
import type { LightingMode } from "@/data/residences";

interface SceneEnvironmentProps {
  mode: LightingMode;
}

const MODE_PRESETS: Record<
  LightingMode,
  {
    bg: string;
    fogColor: string;
    fogNear: number;
    fogFar: number;
    ambientIntensity: number;
    hemiSky: string;
    hemiGround: string;
    hemiIntensity: number;
    sunPos: [number, number, number];
    sunColor: string;
    sunIntensity: number;
    fillColor: string;
    fillIntensity: number;
    envIntensity: number;
  }
> = {
  day: {
    bg: "#c7d9e8",
    fogColor: "#d6e2ec",
    fogNear: 55,
    fogFar: 170,
    ambientIntensity: 0.55,
    hemiSky: "#eef6ff",
    hemiGround: "#6f695e",
    hemiIntensity: 0.75,
    sunPos: [36, 48, 28],
    sunColor: "#fff8eb",
    sunIntensity: 2.3,
    fillColor: "#a8c7e8",
    fillIntensity: 0.65,
    envIntensity: 0.85,
  },
  sunset: {
    bg: "#261c2c",
    fogColor: "#5c3b46",
    fogNear: 48,
    fogFar: 155,
    ambientIntensity: 0.36,
    hemiSky: "#ff9e6d",
    hemiGround: "#2b2029",
    hemiIntensity: 0.65,
    sunPos: [-48, 16, -24],
    sunColor: "#ff9654",
    sunIntensity: 2.4,
    fillColor: "#8e7cc3",
    fillIntensity: 0.55,
    envIntensity: 0.7,
  },
  night: {
    bg: "#07090f",
    fogColor: "#0b101b",
    fogNear: 45,
    fogFar: 150,
    ambientIntensity: 0.2,
    hemiSky: "#2a3e66",
    hemiGround: "#0c0e14",
    hemiIntensity: 0.42,
    sunPos: [-28, 36, 22],
    sunColor: "#9ab8ff",
    sunIntensity: 0.85,
    fillColor: "#e6b468",
    fillIntensity: 0.35,
    envIntensity: 0.48,
  },
};

export function SceneEnvironment({ mode }: SceneEnvironmentProps) {
  const preset = MODE_PRESETS[mode];
  const sunRef = useRef<THREE.DirectionalLight>(null);
  const targetBg = useMemo(() => new THREE.Color(preset.bg), [preset.bg]);

  useFrame(({ scene }, delta) => {
    if (scene.background instanceof THREE.Color) {
      scene.background.lerp(targetBg, Math.min(1, delta * 3));
    } else {
      scene.background = targetBg.clone();
    }
    if (scene.fog instanceof THREE.Fog) {
      scene.fog.color.lerp(targetBg, Math.min(1, delta * 3));
    }
  });

  return (
    <>
      <fog attach="fog" args={[preset.fogColor, preset.fogNear, preset.fogFar]} />

      <ambientLight intensity={preset.ambientIntensity} />
      <hemisphereLight
        args={[preset.hemiSky, preset.hemiGround, preset.hemiIntensity]}
      />

      <directionalLight
        ref={sunRef}
        position={preset.sunPos}
        color={preset.sunColor}
        intensity={preset.sunIntensity}
        castShadow
        shadow-mapSize-width={2048}
        shadow-mapSize-height={2048}
        shadow-camera-near={5}
        shadow-camera-far={130}
        shadow-camera-left={-32}
        shadow-camera-right={32}
        shadow-camera-top={45}
        shadow-camera-bottom={-18}
        shadow-bias={-0.0004}
      />

      <directionalLight
        position={[-24, 18, 26]}
        color={preset.fillColor}
        intensity={preset.fillIntensity}
      />

      {mode === "night" && (
        <Stars
          radius={90}
          depth={40}
          count={1600}
          factor={2.6}
          saturation={0.2}
          fade
          speed={0.4}
        />
      )}

      {/* Procedural studio/sky reflection probe for crisp architectural glass reflections */}
      <Environment resolution={256} frames={1}>
        <group rotation={[-Math.PI / 3, 0, 0]}>
          <Lightformer
            form="rect"
            intensity={mode === "night" ? 0.6 : mode === "sunset" ? 2.2 : 2.8}
            color={
              mode === "night"
                ? "#334d7a"
                : mode === "sunset"
                  ? "#ff9b5e"
                  : "#ffffff"
            }
            scale={[40, 12, 1]}
            position={[0, 16, -15]}
          />
          <Lightformer
            form="ring"
            intensity={mode === "night" ? 0.8 : 1.4}
            color={mode === "sunset" ? "#ffc08a" : "#c8a46b"}
            scale={[20, 20, 1]}
            position={[15, 6, 12]}
          />
          <Lightformer
            form="rect"
            intensity={0.7}
            color={mode === "day" ? "#cfe2f5" : "#445b87"}
            scale={[30, 8, 1]}
            position={[-18, 4, 10]}
          />
        </group>
      </Environment>
    </>
  );
}
