"use client";

import { useEffect, useMemo } from "react";
import * as THREE from "three";
import type { ThreeEvent } from "@react-three/fiber";

interface SceneBadgeSpriteProps {
  text: string;
  position: [number, number, number];
  scaleWidth?: number;
  active?: boolean;
  dotColor?: string;
  onClick?: () => void;
  onHover?: (hovering: boolean) => void;
}

export function SceneBadgeSprite({
  text,
  position,
  scaleWidth = 3.8,
  active = false,
  dotColor,
  onClick,
  onHover,
}: SceneBadgeSpriteProps) {
  const texture = useMemo(() => {
    const canvas = document.createElement("canvas");
    const width = 512;
    const height = 112;
    canvas.width = width;
    canvas.height = height;

    const ctx = canvas.getContext("2d");
    if (ctx) {
      ctx.clearRect(0, 0, width, height);

      const pad = 8;
      const radius = (height - pad * 2) / 2;
      const x = pad;
      const y = pad;
      const w = width - pad * 2;
      const h = height - pad * 2;

      ctx.beginPath();
      ctx.roundRect(x, y, w, h, radius);
      ctx.fillStyle = active ? "#c8a46b" : "rgba(13, 16, 22, 0.92)";
      ctx.fill();

      ctx.lineWidth = 3.5;
      ctx.strokeStyle = active ? "#f4efe6" : "rgba(200, 164, 107, 0.8)";
      ctx.stroke();

      let textStartX = width / 2;
      if (dotColor) {
        const dotX = 44;
        const dotY = height / 2;
        ctx.beginPath();
        ctx.arc(dotX, dotY, 11, 0, Math.PI * 2);
        ctx.fillStyle = active ? "#0b0d11" : dotColor;
        ctx.fill();
        textStartX = width / 2 + 12;
      }

      ctx.font = "600 32px system-ui, -apple-system, Segoe UI, sans-serif";
      ctx.fillStyle = active ? "#0b0d11" : "#f4efe6";
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText(text, textStartX, height / 2 + 2, w - 76);
    }

    const tex = new THREE.CanvasTexture(canvas);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.minFilter = THREE.LinearFilter;
    tex.magFilter = THREE.LinearFilter;
    tex.needsUpdate = true;
    return tex;
  }, [text, active, dotColor]);

  useEffect(() => {
    return () => {
      texture.dispose();
    };
  }, [texture]);

  const aspect = 512 / 112;

  const handleClick = onClick
    ? (e: ThreeEvent<MouseEvent>) => {
        e.stopPropagation();
        onClick();
      }
    : undefined;

  const handleOver = onHover
    ? (e: ThreeEvent<PointerEvent>) => {
        e.stopPropagation();
        document.body.style.cursor = "pointer";
        onHover(true);
      }
    : undefined;

  const handleOut = onHover
    ? (e: ThreeEvent<PointerEvent>) => {
        e.stopPropagation();
        document.body.style.cursor = "auto";
        onHover(false);
      }
    : undefined;

  return (
    <sprite
      position={position}
      scale={[scaleWidth, scaleWidth / aspect, 1]}
      onClick={handleClick}
      onPointerOver={handleOver}
      onPointerOut={handleOut}
    >
      <spriteMaterial
        map={texture}
        transparent
        depthTest={false}
        depthWrite={false}
      />
    </sprite>
  );
}
