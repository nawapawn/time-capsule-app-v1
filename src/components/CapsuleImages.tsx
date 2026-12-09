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

const ASPECT_CLASS: Record<ImageSizeOption, string> = {
  "1:1": "aspect-square",
  "4:5": "aspect-[4/5]",
  "3:4": "aspect-[3/4]",
  "1.91:1": "aspect-[1.91/1]",
  "9:16": "aspect-[9/16]",
};

const SINGLE_MAX_WIDTH: Record<ImageSizeOption, string> = {
  "1:1": "max-w-[260px]",
  "4:5": "max-w-[235px]",
  "3:4": "max-w-[225px]",
  "1.91:1": "max-w-[360px]",
  "9:16": "max-w-[185px]",
};

export default function CapsuleImages({
  images,
  imageSize = "1:1",
  alt,
  blurred = false,
  compact = false,
}: CapsuleImagesProps) {
  if (!images || images.length === 0) return null;

  const aspect = ASPECT_CLASS[imageSize] || "aspect-square";

  if (images.length === 1) {
    const maxW = compact ? "max-w-[180px]" : SINGLE_MAX_WIDTH[imageSize] || "max-w-[260px]";
    return (
      <div className={`w-full ${maxW} mx-auto`}>
        <div
          className={`relative w-full ${aspect} overflow-hidden rounded-xl border border-gray-100 dark:border-neutral-800 bg-gray-50 dark:bg-neutral-800`}
        >
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={images[0]}
            alt={alt}
            loading="lazy"
            decoding="async"
            className={`w-full h-full object-cover object-center transition-all duration-300 ${
              blurred ? "blur-md scale-105" : "hover:scale-105"
            }`}
          />
        </div>
      </div>
    );
  }

  const gridCols =
    images.length === 2
      ? "grid-cols-2 max-w-[420px]"
      : images.length === 3
      ? "grid-cols-3 max-w-[520px]"
      : "grid-cols-2 sm:grid-cols-4 max-w-[560px]";

  return (
    <div className={`grid ${gridCols} gap-2 mx-auto w-full`}>
      {images.map((src, idx) => (
        <div
          key={idx}
          className={`relative w-full ${aspect} overflow-hidden rounded-xl border border-gray-100 dark:border-neutral-800 bg-gray-50 dark:bg-neutral-800`}
        >
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={src}
            alt={`${alt} (${idx + 1})`}
            loading="lazy"
            decoding="async"
            className={`w-full h-full object-cover object-center transition-all duration-300 ${
              blurred ? "blur-md scale-105" : "hover:scale-105"
            }`}
          />
        </div>
      ))}
    </div>
  );
}
