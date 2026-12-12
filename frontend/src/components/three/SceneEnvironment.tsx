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
    skyTop: string;
    skyHorizon: string;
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
  }
> = {
  day: {
    skyTop: "#5a8ec2",
    skyHorizon: "#dce9f4",
    fogColor: "#d6e4f0",
    fogNear: 58,
    fogFar: 175,
    ambientIntensity: 0.55,
    hemiSky: "#eef6ff",
    hemiGround: "#6f695e",
    hemiIntensity: 0.78,
    sunPos: [36, 48, 28],
    sunColor: "#fff8eb",
    sunIntensity: 2.35,
    fillColor: "#a8c7e8",
    fillIntensity: 0.65,
  },
  sunset: {
    skyTop: "#1a1730",
    skyHorizon: "#d97a4f",
    fogColor: "#6e4249",
    fogNear: 52,
    fogFar: 165,
    ambientIntensity: 0.38,
    hemiSky: "#ff9e6d",
    hemiGround: "#2b2029",
    hemiIntensity: 0.68,
    sunPos: [-48, 16, -24],
    sunColor: "#ff9654",
    sunIntensity: 2.45,
    fillColor: "#8e7cc3",
    fillIntensity: 0.55,
  },
  night: {
    skyTop: "#04070e",
    skyHorizon: "#131c2e",
    fogColor: "#0c1220",
    fogNear: 48,
    fogFar: 160,
    ambientIntensity: 0.22,
    hemiSky: "#2a3e66",
    hemiGround: "#0c0e14",
    hemiIntensity: 0.45,
    sunPos: [-28, 36, 22],
    sunColor: "#9ab8ff",
    sunIntensity: 0.9,
    fillColor: "#e6b468",
    fillIntensity: 0.38,
  },
};

const SKY_VERTEX_SHADER = `
  varying vec3 vWorldPosition;
  void main() {
    vec4 worldPosition = modelMatrix * vec4(position, 1.0);
    vWorldPosition = worldPosition.xyz;
    gl_Position = projectionMatrix * viewMatrix * worldPosition;
  }
`;

const SKY_FRAGMENT_SHADER = `
  uniform vec3 uTopColor;
  uniform vec3 uHorizonColor;
  varying vec3 vWorldPosition;
  void main() {
    float h = normalize(vWorldPosition).y;
    float t = pow(clamp(h * 1.15 + 0.05, 0.0, 1.0), 0.7);
    gl_FragColor = vec4(mix(uHorizonColor, uTopColor, t), 1.0);
  }
`;

export function SceneEnvironment({ mode }: SceneEnvironmentProps) {
  const preset = MODE_PRESETS[mode];
  const sunRef = useRef<THREE.DirectionalLight>(null);
  const skyMatRef = useRef<THREE.ShaderMaterial>(null);

  const targetTop = useMemo(() => new THREE.Color(preset.skyTop), [preset.skyTop]);
  const targetHorizon = useMemo(
    () => new THREE.Color(preset.skyHorizon),
    [preset.skyHorizon]
  );
  const targetFog = useMemo(
    () => new THREE.Color(preset.fogColor),
    [preset.fogColor]
  );

  const skyUniforms = useMemo(
    () => ({
      uTopColor: { value: new THREE.Color(MODE_PRESETS.sunset.skyTop) },
      uHorizonColor: { value: new THREE.Color(MODE_PRESETS.sunset.skyHorizon) },
    }),
    []
  );

  useFrame(({ scene }, delta) => {
    const t = Math.min(1, delta * 3);
    if (skyMatRef.current) {
      skyMatRef.current.uniforms.uTopColor.value.lerp(targetTop, t);
      skyMatRef.current.uniforms.uHorizonColor.value.lerp(targetHorizon, t);
    }
    if (scene.fog instanceof THREE.Fog) {
      scene.fog.color.lerp(targetFog, t);
    }
  });

  return (
    <>
      <fog attach="fog" args={[preset.fogColor, preset.fogNear, preset.fogFar]} />

      {/* Atmospheric Procedural Gradient Sky Dome */}
      <mesh scale={145} frustumCulled={false}>
        <sphereGeometry args={[1, 32, 24]} />
        <shaderMaterial
          ref={skyMatRef}
          vertexShader={SKY_VERTEX_SHADER}
          fragmentShader={SKY_FRAGMENT_SHADER}
          uniforms={skyUniforms}
          side={THREE.BackSide}
          depthWrite={false}
        />
      </mesh>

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

      {/* Keyed by mode so architectural glass reflections update with Day / Sunset / Night */}
      <Environment key={mode} resolution={256} frames={1}>
        <group rotation={[-Math.PI / 3, 0, 0]}>
          <Lightformer
            form="rect"
            intensity={mode === "night" ? 0.65 : mode === "sunset" ? 2.2 : 2.8}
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
            intensity={mode === "night" ? 0.85 : 1.4}
            color={mode === "sunset" ? "#ffc08a" : "#c8a46b"}
            scale={[20, 20, 1]}
            position={[15, 6, 12]}
          />
          <Lightformer
            form="rect"
            intensity={0.75}
            color={mode === "day" ? "#cfe2f5" : "#445b87"}
            scale={[30, 8, 1]}
            position={[-18, 4, 10]}
          />
        </group>
      </Environment>
    </>
  );
}
