// src/components/CapsuleImages.tsx
"use client";

import React from "react";
import type { ImageSizeOption } from "@/types";

interface CapsuleImagesProps {
  images: string[];
  imageSize?: ImageSizeOption;
  alt: string;
  blurred?: boolean;
  compact?: boolean;
}

export default function CapsuleImages({
  images,
  imageSize = "small",
  alt,
  blurred = false,
  compact = false,
}: CapsuleImagesProps) {
  if (!images || images.length === 0) return null;

  // Height classes by user-selected size (kept compact & clean)
  const heightClass = compact
    ? "h-24"
    : imageSize === "large"
    ? "h-52 sm:h-60"
    : imageSize === "medium"
    ? "h-36 sm:h-44"
    : "h-24 sm:h-28";

  const gridCols =
    images.length === 1
      ? imageSize === "small"
        ? "grid-cols-2 sm:grid-cols-3"
        : imageSize === "medium"
        ? "grid-cols-1 sm:grid-cols-2"
        : "grid-cols-1"
      : images.length === 2
      ? "grid-cols-2"
      : images.length === 3
      ? "grid-cols-3"
      : "grid-cols-2 sm:grid-cols-4";

  return (
    <div className={`grid ${gridCols} gap-2`}>
      {images.map((src, idx) => (
        <div
          key={idx}
          className={`relative overflow-hidden rounded-xl border border-gray-100 dark:border-neutral-800 bg-gray-50 dark:bg-neutral-800 ${heightClass}`}
        >
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={src}
            alt={`${alt} (${idx + 1})`}
            className={`w-full h-full object-cover object-center transition-all duration-300 ${
              blurred ? "blur-md scale-105" : "hover:scale-105"
            }`}
          />
        </div>
      ))}
    </div>
  );
}
