"use client";

import React from "react";

interface Star {
  id: number;
  x: number;
  y: number;
  size: number;
  dur: number;
  delay: number;
  color: string;
  sparkle: boolean;
}

/**
 * Deterministic lightweight starfield (70 subtle stars + 10 four-point lavender/white sparkles)
 * rendered only in Dark Mode (`hidden dark:block`).
 */
function buildStars(): Star[] {
  const stars: Star[] = [];
  const colors = ["#FFFFFF", "#F3ECFF", "#DDD2FF", "#C4B5FD", "#E9D5FF"];

  for (let i = 0; i < 80; i++) {
    const s1 = Math.abs(Math.sin(i * 12.9898 + 3.14) * 43758.5453) % 1;
    const s2 = Math.abs(Math.sin(i * 78.233 + 1.61) * 24634.6345) % 1;
    const s3 = Math.abs(Math.sin(i * 45.164 + 2.71) * 19384.2918) % 1;
    const sparkle = i % 8 === 0;

    stars.push({
      id: i,
      x: Number((s1 * 98 + 1).toFixed(2)),
      y: Number((s2 * 98 + 1).toFixed(2)),
      size: sparkle ? Number((6 + s3 * 6).toFixed(1)) : Number((1.2 + s3 * 1.8).toFixed(1)),
      dur: Number((2.4 + s1 * 3.8).toFixed(2)),
      delay: Number((s2 * 4.5).toFixed(2)),
      color: colors[i % colors.length],
      sparkle,
    });
  }
  return stars;
}

const STARS = buildStars();

export default function DarkStarfield() {
  return (
    <div
      aria-hidden="true"
      className="hidden dark:block fixed inset-0 z-[1] pointer-events-none overflow-hidden select-none mix-blend-screen"
    >
      {/* Subtle deep-space lavender ambient glow */}
      <div
        className="absolute -top-24 left-1/4 w-[420px] h-[420px] rounded-full opacity-20 blur-3xl"
        style={{
          background: "radial-gradient(circle, rgba(118,87,232,0.55) 0%, transparent 70%)",
        }}
      />
      <div
        className="absolute bottom-0 right-1/5 w-[360px] h-[360px] rounded-full opacity-15 blur-3xl"
        style={{
          background: "radial-gradient(circle, rgba(168,107,255,0.45) 0%, transparent 70%)",
        }}
      />

      {/* Twinkling stars & 4-point sparkles */}
      {STARS.map((star) =>
        star.sparkle ? (
          <svg
            key={star.id}
            viewBox="0 0 24 24"
            className="mc-dark-star absolute"
            style={{
              left: `${star.x}%`,
              top: `${star.y}%`,
              width: `${star.size}px`,
              height: `${star.size}px`,
              animationDuration: `${star.dur}s`,
              animationDelay: `${star.delay}s`,
              filter: "drop-shadow(0 0 4px rgba(196,181,253,0.8))",
            }}
          >
            <path
              d="M12 1 L13.8 10.2 L23 12 L13.8 13.8 L12 23 L10.2 13.8 L1 12 L10.2 10.2 Z"
              fill={star.color}
            />
          </svg>
        ) : (
          <span
            key={star.id}
            className="mc-dark-star absolute rounded-full"
            style={{
              left: `${star.x}%`,
              top: `${star.y}%`,
              width: `${star.size}px`,
              height: `${star.size}px`,
              backgroundColor: star.color,
              boxShadow: `0 0 ${star.size * 2.5}px ${star.color}`,
              animationDuration: `${star.dur}s`,
              animationDelay: `${star.delay}s`,
            }}
          />
        )
      )}
    </div>
  );
}
