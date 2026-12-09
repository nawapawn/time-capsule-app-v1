"use client";

import React, { useId, useState, useMemo, useRef, useEffect } from "react";
import { playUnlockChime } from "@/utils/unlockSound";

/**
 * Generates a mathematically smooth 12-lobe scalloped seal path centered at (450, 150).
 */
function buildScallopedSealPath(): string {
  const cx = 450;
  const cy = 150;
  const lobes = 12;
  const baseR = 99;
  const amp = 8.8;
  const steps = 180;
  const parts: string[] = [];

  for (let i = 0; i < steps; i++) {
    const theta = (i / steps) * Math.PI * 2 - Math.PI / 2;
    const r = baseR + amp * Math.cos(lobes * (theta + Math.PI / 2));
    const x = cx + r * Math.cos(theta);
    const y = cy + r * Math.sin(theta);
    parts.push(`${i === 0 ? "M" : "L"} ${x.toFixed(2)} ${y.toFixed(2)}`);
  }

  return `${parts.join(" ")} Z`;
}

function createFourPointStarPath(cx: number, cy: number, outerR: number, innerR: number): string {
  return [
    `M ${cx} ${cy - outerR}`,
    `L ${cx + innerR} ${cy - innerR}`,
    `L ${cx + outerR} ${cy}`,
    `L ${cx + innerR} ${cy + innerR}`,
    `L ${cx} ${cy + outerR}`,
    `L ${cx - innerR} ${cy + innerR}`,
    `L ${cx - outerR} ${cy}`,
    `L ${cx - innerR} ${cy - innerR} Z`,
  ].join(" ");
}

const SEAL_PATH = buildScallopedSealPath();

const DUST_PARTICLES = [
  // Left beam particles
  { x: 110, y: 122, r: 1.6, dir: "left", dur: 4.8, delay: 0.2 },
  { x: 155, y: 168, r: 2.1, dir: "left", dur: 5.4, delay: 1.1 },
  { x: 195, y: 136, r: 1.4, dir: "left", dur: 4.2, delay: 2.0 },
  { x: 225, y: 154, r: 1.8, dir: "left", dur: 5.0, delay: 0.6 },
  { x: 85, y: 185, r: 1.5, dir: "left", dur: 6.1, delay: 1.7 },
  { x: 245, y: 138, r: 1.3, dir: "left", dur: 4.5, delay: 2.8 },
  // Right beam particles
  { x: 790, y: 124, r: 1.6, dir: "right", dur: 4.9, delay: 0.5 },
  { x: 745, y: 170, r: 2.0, dir: "right", dur: 5.5, delay: 1.4 },
  { x: 705, y: 138, r: 1.4, dir: "right", dur: 4.3, delay: 2.3 },
  { x: 675, y: 156, r: 1.9, dir: "right", dur: 5.1, delay: 0.9 },
  { x: 815, y: 182, r: 1.5, dir: "right", dur: 6.0, delay: 1.9 },
  { x: 655, y: 140, r: 1.3, dir: "right", dur: 4.6, delay: 3.1 },
] as const;

interface BurstParticle {
  id: number;
  kind: "star" | "circle";
  d?: string;
  r?: number;
  color: string;
  tx: string;
  ty: string;
  dur: string;
  delay: string;
  rot: string;
  sc: string;
}

/**
 * Deterministic 34-particle burst (4-point SVG diamond stars & bokeh light motes)
 * for SSR-safe, zero-hydration-mismatch cinematic unlock burst.
 */
function buildBurstParticles(): BurstParticle[] {
  const total = 34;
  const colors = ["#FFFFFF", "#F5ECFF", "#DFC4FF", "#B784FF", "#9B62FF"];
  const list: BurstParticle[] = [];

  for (let i = 0; i < total; i++) {
    // Deterministic pseudo-random in [0, 1)
    const s1 = Math.abs(Math.sin(i * 12.9898 + 1.23) * 43758.5453) % 1;
    const s2 = Math.abs(Math.sin(i * 78.233 + 4.56) * 24634.6345) % 1;
    const s3 = Math.abs(Math.sin(i * 39.425 + 7.89) * 19384.2918) % 1;

    const angle = (i / total) * Math.PI * 2 + (s1 - 0.5) * 0.28;
    const isWide = i % 3 === 0;
    const dist = isWide ? 165 + s2 * 145 : 95 + s2 * 115;
    const tx = `${(Math.cos(angle) * dist * 1.15).toFixed(1)}px`;
    const ty = `${(Math.sin(angle) * dist * 0.85).toFixed(1)}px`;
    const dur = `${(0.85 + s3 * 0.55).toFixed(2)}s`;
    const delay = `${(0.18 + s1 * 0.14).toFixed(2)}s`;
    const rot = `${((s2 - 0.5) * 140).toFixed(0)}deg`;
    const sc = (0.6 + s3 * 0.85).toFixed(2);
    const color = colors[i % colors.length];

    if (i % 2 === 0) {
      const size = 5 + s1 * 9;
      list.push({
        id: i,
        kind: "star",
        d: createFourPointStarPath(450, 150, size, size * 0.22),
        color,
        tx,
        ty,
        dur,
        delay,
        rot,
        sc,
      });
    } else {
      list.push({
        id: i,
        kind: "circle",
        r: Number((1.6 + s2 * 3.2).toFixed(1)),
        color,
        tx,
        ty,
        dur,
        delay,
        rot,
        sc,
      });
    }
  }
  return list;
}

const BURST_PARTICLES = buildBurstParticles();

interface GlowingLockBadgeProps {
  className?: string;
  /** When true, clicking the badge triggers the cinematic SVG unlock & dissolve sequence */
  canUnlock?: boolean;
  /** Called immediately when the unlock animation starts */
  onUnlockStart?: () => void;
  /** Called after the unlock animation completes (~1.45s) */
  onUnlockComplete?: () => void;
}

export default function GlowingLockBadge({
  className = "",
  canUnlock = false,
  onUnlockStart,
  onUnlockComplete,
}: GlowingLockBadgeProps) {
  const rawId = useId();
  const uid = useMemo(() => rawId.replace(/:/g, ""), [rawId]);
  const id = (name: string) => `${uid}-${name}`;

  const [unlockState, setUnlockState] = useState<"idle" | "unlocking" | "unlocked">("idle");
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    return () => {
      if (timerRef.current) clearTimeout(timerRef.current);
    };
  }, []);

  const triggerUnlock = (e?: React.MouseEvent | React.KeyboardEvent) => {
    if (!canUnlock || unlockState !== "idle") return;
    if (e) {
      e.preventDefault();
      e.stopPropagation();
    }
    setUnlockState("unlocking");
    playUnlockChime();
    onUnlockStart?.();

    timerRef.current = setTimeout(() => {
      setUnlockState("unlocked");
      onUnlockComplete?.();
    }, 1480);
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (!canUnlock) return;
    if (e.key === "Enter" || e.key === " ") {
      triggerUnlock(e);
    }
  };

  const stateClass =
    unlockState === "unlocking"
      ? "glb-is-unlocking"
      : unlockState === "unlocked"
      ? "glb-is-unlocked"
      : "";

  return (
    <div
      className={`w-full flex items-center justify-center select-none ${
        canUnlock && unlockState === "idle" ? "cursor-pointer" : "pointer-events-none"
      } ${className}`}
      onClick={canUnlock ? triggerUnlock : undefined}
      onKeyDown={canUnlock ? handleKeyDown : undefined}
      role={canUnlock ? "button" : undefined}
      tabIndex={canUnlock && unlockState === "idle" ? 0 : undefined}
      aria-label={canUnlock ? "Click to unlock memory capsule" : "Glowing Purple Lock Badge"}
    >
      <svg
        className={`glb-svg w-full h-auto block overflow-visible drop-shadow-[0_0_24px_rgba(145,85,255,0.3)] ${
          canUnlock && unlockState === "idle"
            ? "hover:drop-shadow-[0_0_38px_rgba(174,118,255,0.55)] transition-[filter] duration-300"
            : ""
        } ${stateClass}`}
        viewBox="0 0 900 300"
        preserveAspectRatio="xMidYMid meet"
        xmlns="http://www.w3.org/2000/svg"
        role="img"
        aria-label="Glowing Purple Lock Badge"
      >
        <defs>
          {/* Ambient Nebula Aura */}
          <radialGradient id={id("ambientAuraWide")} cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#A86BFF" stopOpacity="0.55" />
            <stop offset="35%" stopColor="#7657E8" stopOpacity="0.28" />
            <stop offset="70%" stopColor="#4A1FB8" stopOpacity="0.08" />
            <stop offset="100%" stopColor="#000000" stopOpacity="0" />
          </radialGradient>

          <radialGradient id={id("ambientAuraCore")} cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#E7D1FF" stopOpacity="0.7" />
            <stop offset="45%" stopColor="#A366FF" stopOpacity="0.35" />
            <stop offset="100%" stopColor="#7657E8" stopOpacity="0" />
          </radialGradient>

          {/* Multi-layer Volumetric Beam Gradients (Left) */}
          <linearGradient id={id("beamMistLeft")} x1="0%" y1="50%" x2="100%" y2="50%">
            <stop offset="0%" stopColor="#7B42F6" stopOpacity="0" />
            <stop offset="28%" stopColor="#9A5CFF" stopOpacity="0.22" />
            <stop offset="75%" stopColor="#C89BFF" stopOpacity="0.45" />
            <stop offset="100%" stopColor="#E6D2FF" stopOpacity="0.65" />
          </linearGradient>

          <linearGradient id={id("beamMainLeft")} x1="0%" y1="50%" x2="100%" y2="50%">
            <stop offset="0%" stopColor="#8B54F7" stopOpacity="0" />
            <stop offset="15%" stopColor="#A670FF" stopOpacity="0.35" />
            <stop offset="55%" stopColor="#CEAAFF" stopOpacity="0.68" />
            <stop offset="88%" stopColor="#E9D7FF" stopOpacity="0.88" />
            <stop offset="100%" stopColor="#FFFFFF" stopOpacity="0.96" />
          </linearGradient>

          <linearGradient id={id("beamCoreLeft")} x1="0%" y1="50%" x2="100%" y2="50%">
            <stop offset="0%" stopColor="#C9A3FF" stopOpacity="0" />
            <stop offset="45%" stopColor="#EBD9FF" stopOpacity="0.32" />
            <stop offset="100%" stopColor="#FFFFFF" stopOpacity="0.72" />
          </linearGradient>

          {/* Multi-layer Volumetric Beam Gradients (Right) */}
          <linearGradient id={id("beamMistRight")} x1="100%" y1="50%" x2="0%" y2="50%">
            <stop offset="0%" stopColor="#7B42F6" stopOpacity="0" />
            <stop offset="28%" stopColor="#9A5CFF" stopOpacity="0.22" />
            <stop offset="75%" stopColor="#C89BFF" stopOpacity="0.45" />
            <stop offset="100%" stopColor="#E6D2FF" stopOpacity="0.65" />
          </linearGradient>

          <linearGradient id={id("beamMainRight")} x1="100%" y1="50%" x2="0%" y2="50%">
            <stop offset="0%" stopColor="#8B54F7" stopOpacity="0" />
            <stop offset="15%" stopColor="#A670FF" stopOpacity="0.35" />
            <stop offset="55%" stopColor="#CEAAFF" stopOpacity="0.68" />
            <stop offset="88%" stopColor="#E9D7FF" stopOpacity="0.88" />
            <stop offset="100%" stopColor="#FFFFFF" stopOpacity="0.96" />
          </linearGradient>

          <linearGradient id={id("beamCoreRight")} x1="100%" y1="50%" x2="0%" y2="50%">
            <stop offset="0%" stopColor="#C9A3FF" stopOpacity="0" />
            <stop offset="45%" stopColor="#EBD9FF" stopOpacity="0.32" />
            <stop offset="100%" stopColor="#FFFFFF" stopOpacity="0.72" />
          </linearGradient>

          {/* Luminous Beam Rim Highlights */}
          <linearGradient id={id("beamRimLeft")} x1="0%" y1="50%" x2="100%" y2="50%">
            <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0" />
            <stop offset="30%" stopColor="#E6D0FF" stopOpacity="0.7" />
            <stop offset="100%" stopColor="#FFFFFF" stopOpacity="1" />
          </linearGradient>

          <linearGradient id={id("beamRimRight")} x1="100%" y1="50%" x2="0%" y2="50%">
            <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0" />
            <stop offset="30%" stopColor="#E6D0FF" stopOpacity="0.7" />
            <stop offset="100%" stopColor="#FFFFFF" stopOpacity="1" />
          </linearGradient>

          {/* Sculpted 3D Scalloped Seal Gradients */}
          <radialGradient id={id("sealOuterGrad")} cx="46%" cy="38%" r="58%">
            <stop offset="0%" stopColor="#C89BFF" />
            <stop offset="34%" stopColor="#9E5CFF" />
            <stop offset="68%" stopColor="#8A47F5" />
            <stop offset="88%" stopColor="#B988FF" />
            <stop offset="100%" stopColor="#F2E4FF" />
          </radialGradient>

          <linearGradient id={id("sealRimGrad")} x1="15%" y1="0%" x2="85%" y2="100%">
            <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.98" />
            <stop offset="45%" stopColor="#DFC4FF" stopOpacity="0.78" />
            <stop offset="100%" stopColor="#F6ECFF" stopOpacity="0.92" />
          </linearGradient>

          <radialGradient id={id("sealInnerDisc")} cx="44%" cy="36%" r="62%">
            <stop offset="0%" stopColor="#A86BFF" />
            <stop offset="52%" stopColor="#843FF2" />
            <stop offset="86%" stopColor="#6F2EE3" />
            <stop offset="100%" stopColor="#9A5CFF" />
          </radialGradient>

          <linearGradient id={id("glassSpecular")} x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.46" />
            <stop offset="55%" stopColor="#EBD9FF" stopOpacity="0.08" />
            <stop offset="100%" stopColor="#FFFFFF" stopOpacity="0" />
          </linearGradient>

          <linearGradient id={id("crystallineSheen")} x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.22" />
            <stop offset="35%" stopColor="#FFFFFF" stopOpacity="0" />
            <stop offset="65%" stopColor="#FFFFFF" stopOpacity="0" />
            <stop offset="100%" stopColor="#E8D2FF" stopOpacity="0.2" />
          </linearGradient>

          {/* Padlock Metallic Lavender-White Gradients */}
          <linearGradient id={id("padlockBodyGrad")} x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="#FFFFFF" />
            <stop offset="55%" stopColor="#F4EBFF" />
            <stop offset="100%" stopColor="#DBC4FF" />
          </linearGradient>

          <linearGradient id={id("padlockShackleGrad")} x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#FFFFFF" />
            <stop offset="50%" stopColor="#EFE2FF" />
            <stop offset="100%" stopColor="#D4B7FF" />
          </linearGradient>

          <linearGradient id={id("keyholeGrad")} x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="#6524D4" />
            <stop offset="100%" stopColor="#8B4CF7" />
          </linearGradient>

          {/* Unlock Burst & Prism Gradients */}
          <radialGradient id={id("unlockFlashGrad")} cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#FFFFFF" stopOpacity="1" />
            <stop offset="32%" stopColor="#ECD9FF" stopOpacity="0.82" />
            <stop offset="68%" stopColor="#9A5CFF" stopOpacity="0.32" />
            <stop offset="100%" stopColor="#7657E8" stopOpacity="0" />
          </radialGradient>

          <linearGradient id={id("prismRayGrad")} x1="50%" y1="0%" x2="50%" y2="100%">
            <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0" />
            <stop offset="50%" stopColor="#EBD9FF" stopOpacity="0.72" />
            <stop offset="100%" stopColor="#FFFFFF" stopOpacity="0" />
          </linearGradient>

          {/* Clip Path for Inner Glass Orb */}
          <clipPath id={id("innerDiscClip")}>
            <circle cx="450" cy="150" r="72" />
          </clipPath>

          {/* Rich Glow & Depth Filters */}
          <filter id={id("mistBlur")} x="-20%" y="-40%" width="140%" height="180%">
            <feGaussianBlur stdDeviation="16" />
          </filter>

          <filter id={id("beamGlow")} x="-15%" y="-35%" width="130%" height="170%">
            <feGaussianBlur stdDeviation="5.5" result="blur" />
            <feMerge>
              <feMergeNode in="blur" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>

          <filter id={id("arcNeonGlow")} x="-60%" y="-60%" width="220%" height="220%">
            <feGaussianBlur stdDeviation="8" result="outerBlur" />
            <feGaussianBlur stdDeviation="3" result="innerBlur" />
            <feMerge>
              <feMergeNode in="outerBlur" />
              <feMergeNode in="innerBlur" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>

          <filter id={id("sealBloom")} x="-45%" y="-45%" width="190%" height="190%">
            <feGaussianBlur stdDeviation="18" result="bloomWide" />
            <feGaussianBlur stdDeviation="6" result="bloomTight" />
            <feMerge>
              <feMergeNode in="bloomWide" />
              <feMergeNode in="bloomTight" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>

          <filter id={id("padlockShadow")} x="-35%" y="-35%" width="170%" height="170%">
            <feDropShadow dx="0" dy="5" stdDeviation="6" floodColor="#381082" floodOpacity="0.45" />
          </filter>

          <filter id={id("sparkleGlow")} x="-80%" y="-80%" width="260%" height="260%">
            <feGaussianBlur stdDeviation="4.5" result="sBlur" />
            <feMerge>
              <feMergeNode in="sBlur" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>

          <filter id={id("ringSoftBlur")} x="-50%" y="-50%" width="200%" height="200%">
            <feGaussianBlur stdDeviation="10" />
          </filter>
        </defs>

        {/* 1. Atmospheric Breathing Lavender Nebula Aura */}
        <g className="glb-aura-group">
          <ellipse cx="450" cy="150" rx="235" ry="145" fill={`url(#${id("ambientAuraWide")})`} />
          <circle cx="450" cy="150" r="132" fill={`url(#${id("ambientAuraCore")})`} />
        </g>

        {/* 2. Multi-Layer Volumetric Lavender Energy Beams */}
        <g className="glb-beam-group">
          <g filter={`url(#${id("mistBlur")})`}>
            <path
              d="M -20 42 C 145 86, 260 116, 372 130 L 372 174 C 260 190, 145 224, -20 272 Z"
              fill={`url(#${id("beamMistLeft")})`}
            />
            <path
              d="M 920 42 C 755 86, 640 116, 528 130 L 528 174 C 640 190, 755 224, 920 272 Z"
              fill={`url(#${id("beamMistRight")})`}
            />
          </g>

          <g filter={`url(#${id("beamGlow")})`}>
            <path
              d="M -10 60 C 148 94, 258 122, 368 134 L 368 170 C 258 184, 148 214, -10 250 Z"
              fill={`url(#${id("beamMainLeft")})`}
            />
            <path
              d="M 910 60 C 752 94, 642 122, 532 134 L 532 170 C 642 184, 752 214, 910 250 Z"
              fill={`url(#${id("beamMainRight")})`}
            />

            <path
              d="M 45 96 C 175 118, 272 135, 368 143 L 368 161 C 272 170, 175 188, 45 212 Z"
              fill={`url(#${id("beamCoreLeft")})`}
            />
            <path
              d="M 855 96 C 725 118, 628 135, 532 143 L 532 161 C 628 170, 725 188, 855 212 Z"
              fill={`url(#${id("beamCoreRight")})`}
            />

            <path
              d="M -10 60 C 148 94, 258 122, 368 134"
              fill="none"
              stroke={`url(#${id("beamRimLeft")})`}
              strokeWidth="3.2"
              strokeLinecap="round"
            />
            <path
              d="M -10 250 C 148 214, 258 184, 368 170"
              fill="none"
              stroke={`url(#${id("beamRimLeft")})`}
              strokeWidth="2.4"
              strokeLinecap="round"
              opacity="0.72"
            />
            <path
              d="M 910 60 C 752 94, 642 122, 532 134"
              fill="none"
              stroke={`url(#${id("beamRimRight")})`}
              strokeWidth="3.2"
              strokeLinecap="round"
            />
            <path
              d="M 910 250 C 752 214, 642 184, 532 170"
              fill="none"
              stroke={`url(#${id("beamRimRight")})`}
              strokeWidth="2.4"
              strokeLinecap="round"
              opacity="0.72"
            />

            <path
              className="glb-beam-shimmer"
              d="M -10 60 C 148 94, 258 122, 368 134"
              fill="none"
              stroke="#FFFFFF"
              strokeWidth="2.2"
              strokeLinecap="round"
            />
            <path
              className="glb-beam-shimmer"
              d="M 910 60 C 752 94, 642 122, 532 134"
              fill="none"
              stroke="#FFFFFF"
              strokeWidth="2.2"
              strokeLinecap="round"
            />
          </g>
        </g>

        {/* 3. Floating Ethereal Light Dust */}
        <g className="glb-dust-layer" filter={`url(#${id("sparkleGlow")})`}>
          {DUST_PARTICLES.map((p, idx) => (
            <circle
              key={idx}
              cx={p.x}
              cy={p.y}
              r={p.r}
              fill={p.r > 1.7 ? "#FFFFFF" : "#E9D4FF"}
              style={{
                animation: `${
                  p.dir === "left" ? "glbDustDriftLeft" : "glbDustDriftRight"
                } ${p.dur}s ease-in-out ${p.delay}s infinite`,
              }}
            />
          ))}
        </g>

        {/* 4. Glowing Curved Signal Arcs (Left & Right) */}
        <g fill="none" strokeLinecap="round" filter={`url(#${id("arcNeonGlow")})`}>
          <g className="glb-arcs-left">
            <g className="glb-arc-inner">
              <path d="M 296 120 C 277 141, 277 169, 296 190" stroke="#C58CFF" strokeWidth="11" opacity="0.45" />
              <path d="M 296 120 C 277 141, 277 169, 296 190" stroke="#FFFFFF" strokeWidth="6.2" opacity="0.96" />
            </g>
            <g className="glb-arc-outer">
              <path d="M 264 110 C 238 137, 238 173, 264 200" stroke="#B778FF" strokeWidth="12" opacity="0.4" />
              <path d="M 264 110 C 238 137, 238 173, 264 200" stroke="#FFFFFF" strokeWidth="7.2" opacity="0.98" />
            </g>
          </g>

          <g className="glb-arcs-right">
            <g className="glb-arc-inner">
              <path d="M 604 120 C 623 141, 623 169, 604 190" stroke="#C58CFF" strokeWidth="11" opacity="0.45" />
              <path d="M 604 120 C 623 141, 623 169, 604 190" stroke="#FFFFFF" strokeWidth="6.2" opacity="0.96" />
            </g>
            <g className="glb-arc-outer">
              <path d="M 636 110 C 662 137, 662 173, 636 200" stroke="#B778FF" strokeWidth="12" opacity="0.4" />
              <path d="M 636 110 C 662 137, 662 173, 636 200" stroke="#FFFFFF" strokeWidth="7.2" opacity="0.98" />
            </g>
          </g>
        </g>

        {/* 5. Center Sculpted 3D Scalloped Lavender Emblem + Padlock */}
        <g className="glb-emblem-group">
          <path
            d={SEAL_PATH}
            fill={`url(#${id("sealOuterGrad")})`}
            stroke={`url(#${id("sealRimGrad")})`}
            strokeWidth="2.8"
            filter={`url(#${id("sealBloom")})`}
          />

          <circle
            cx="450"
            cy="150"
            r="81"
            fill="none"
            stroke="#EAD8FF"
            strokeWidth="1.5"
            strokeOpacity="0.35"
          />

          <circle
            cx="450"
            cy="150"
            r="72"
            fill={`url(#${id("sealInnerDisc")})`}
            stroke="#D6B8FF"
            strokeWidth="1.6"
            strokeOpacity="0.55"
          />

          <g clipPath={`url(#${id("innerDiscClip")})`}>
            <rect
              className="glb-inner-sheen"
              x="365"
              y="65"
              width="170"
              height="170"
              fill={`url(#${id("crystallineSheen")})`}
            />
            <ellipse
              cx="450"
              cy="104"
              rx="56"
              ry="32"
              fill={`url(#${id("glassSpecular")})`}
            />
          </g>

          {/* 3D Sculpted Padlock Icon */}
          <g filter={`url(#${id("padlockShadow")})`}>
            <g className="glb-shackle-group">
              <path
                d="M 426 137 V 124 C 426 109.2, 436.7 98.5, 450 98.5 C 463.3 98.5, 474 109.2, 474 124 V 137"
                fill="none"
                stroke={`url(#${id("padlockShackleGrad")})`}
                strokeWidth="11"
                strokeLinecap="round"
              />
              <path
                d="M 432 117 C 436 106, 443 102, 451 102"
                fill="none"
                stroke="#FFFFFF"
                strokeWidth="2.6"
                strokeLinecap="round"
                opacity="0.85"
              />
            </g>

            <rect
              x="411.5"
              y="134.5"
              width="77"
              height="59"
              rx="12.5"
              fill={`url(#${id("padlockBodyGrad")})`}
              stroke="#FFFFFF"
              strokeWidth="1.2"
              strokeOpacity="0.8"
            />

            <path
              d="M 423 137.5 H 477"
              stroke="#FFFFFF"
              strokeWidth="2.2"
              strokeLinecap="round"
              opacity="0.9"
            />

            <g className="glb-keyhole-group">
              <circle cx="450" cy="158" r="7.8" fill={`url(#${id("keyholeGrad")})`} />
              <path
                d="M 446.2 162 L 453.8 162 L 455.3 176.5 C 455.3 178.2, 453.5 179.2, 450 179.2 C 446.5 179.2, 444.7 178.2, 444.7 176.5 Z"
                fill={`url(#${id("keyholeGrad")})`}
              />
            </g>
          </g>
        </g>

        {/* 6. Radiant Four-Point Sparkles & Micro-Stars */}
        <g className="glb-sparkles-group" fill="#FFFFFF" filter={`url(#${id("sparkleGlow")})`}>
          <path
            className="glb-sparkle-1"
            d="M 332 58 L 334.6 71.2 L 348 74 L 334.6 76.8 L 332 90 L 329.4 76.8 L 316 74 L 329.4 71.2 Z"
          />
          <path
            className="glb-sparkle-2"
            d="M 336 215 L 338.2 225.8 L 349 228 L 338.2 230.2 L 336 241 L 333.8 230.2 L 323 228 L 333.8 225.8 Z"
          />
          <path
            className="glb-sparkle-3"
            d="M 579 88 L 581.2 97.8 L 591 100 L 581.2 102.2 L 579 112 L 576.8 102.2 L 567 100 L 576.8 97.8 Z"
          />
          <path
            className="glb-sparkle-4"
            d="M 558 220 L 560.6 233.2 L 574 236 L 560.6 238.8 L 558 252 L 555.4 238.8 L 542 236 L 555.4 233.2 Z"
          />
          <path
            className="glb-sparkle-mini-1"
            d="M 374 37 L 375.4 42.6 L 381 44 L 375.4 45.4 L 374 51 L 372.6 45.4 L 367 44 L 372.6 42.6 Z"
            opacity="0.85"
          />
          <path
            className="glb-sparkle-mini-2"
            d="M 534 50 L 535.2 54.8 L 540 56 L 535.2 57.2 L 534 62 L 532.8 57.2 L 528 56 L 532.8 54.8 Z"
            opacity="0.8"
          />
          <path
            className="glb-sparkle-mini-3"
            d="M 392 256 L 393.2 260.8 L 398 262 L 393.2 263.2 L 392 268 L 390.8 263.2 L 386 262 L 390.8 260.8 Z"
            opacity="0.75"
          />
          <path
            className="glb-sparkle-mini-4"
            d="M 604 188 L 605.3 192.7 L 610 194 L 605.3 195.3 L 604 200 L 602.7 195.3 L 598 194 L 602.7 192.7 Z"
            opacity="0.8"
          />
        </g>

        {/* 7. Pure SVG Unlock Burst & Dissolve FX Layer */}
        {unlockState === "unlocking" && (
          <g className="glb-unlock-fx-layer">
            {/* Delicate Radial Prism Light Rays */}
            <g className="glb-fx-prism-rays" filter={`url(#${id("sparkleGlow")})`}>
              <rect x="448.8" y="38" width="2.4" height="224" rx="1.2" fill={`url(#${id("prismRayGrad")})`} />
              <rect x="448.8" y="38" width="2.4" height="224" rx="1.2" fill={`url(#${id("prismRayGrad")})`} transform="rotate(45 450 150)" />
              <rect x="448.8" y="38" width="2.4" height="224" rx="1.2" fill={`url(#${id("prismRayGrad")})`} transform="rotate(90 450 150)" />
              <rect x="448.8" y="38" width="2.4" height="224" rx="1.2" fill={`url(#${id("prismRayGrad")})`} transform="rotate(135 450 150)" />
              <rect x="449.2" y="58" width="1.6" height="184" rx="0.8" fill={`url(#${id("prismRayGrad")})`} transform="rotate(22.5 450 150)" opacity="0.6" />
              <rect x="449.2" y="58" width="1.6" height="184" rx="0.8" fill={`url(#${id("prismRayGrad")})`} transform="rotate(67.5 450 150)" opacity="0.6" />
              <rect x="449.2" y="58" width="1.6" height="184" rx="0.8" fill={`url(#${id("prismRayGrad")})`} transform="rotate(112.5 450 150)" opacity="0.6" />
              <rect x="449.2" y="58" width="1.6" height="184" rx="0.8" fill={`url(#${id("prismRayGrad")})`} transform="rotate(157.5 450 150)" opacity="0.6" />
            </g>

            {/* Layered Harmonic Shockwave Rings */}
            <circle
              className="glb-fx-ring-soft"
              cx="450"
              cy="150"
              r="84"
              fill="none"
              stroke="#B47CFF"
              strokeWidth="18"
              filter={`url(#${id("ringSoftBlur")})`}
            />
            <circle
              className="glb-fx-ring-outer"
              cx="450"
              cy="150"
              r="82"
              fill="none"
              stroke="#FFFFFF"
              filter={`url(#${id("arcNeonGlow")})`}
            />
            <circle
              className="glb-fx-ring-inner"
              cx="450"
              cy="150"
              r="74"
              fill="none"
              stroke="#DFC4FF"
              strokeDasharray="8 10"
              strokeLinecap="round"
              filter={`url(#${id("sparkleGlow")})`}
            />

            {/* Center Silky Light Bloom */}
            <circle className="glb-fx-core-flash" cx="450" cy="150" r="115" fill={`url(#${id("unlockFlashGrad")})`} />

            {/* Dynamic 4-Point SVG Stars & Bokeh Motes Burst Layer */}
            <g filter={`url(#${id("sparkleGlow")})`}>
              {BURST_PARTICLES.map((p) => {
                const vars = {
                  "--tx": p.tx,
                  "--ty": p.ty,
                  "--dur": p.dur,
                  "--delay": p.delay,
                  "--rot": p.rot,
                  "--sc": p.sc,
                } as React.CSSProperties;

                return p.kind === "star" ? (
                  <path key={p.id} className="glb-burst-particle" d={p.d} fill={p.color} style={vars} />
                ) : (
                  <circle key={p.id} className="glb-burst-particle" cx={450} cy={150} r={p.r} fill={p.color} style={vars} />
                );
              })}
            </g>
          </g>
        )}
      </svg>
    </div>
  );
}
