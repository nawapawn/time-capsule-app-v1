"use client";

import React from "react";
import Link from "next/link";
import Image from "next/image";

/**
 * BrandLogo — Clickable Memory Capsule rocket emblem linking to the homepage (`/`).
 */
export default function BrandLogo() {
  return (
    <Link
      href="/"
      className="cursor-pointer inline-flex items-center justify-center rounded-xl p-1 hover:scale-105 active:scale-95 transition-transform"
      aria-label="Memory Capsule Home"
      title="Memory Capsule Home"
    >
      <Image
        src="/export-removebg-preview.png"
        alt="Memory Capsule Logo"
        width={40}
        height={40}
        className="w-10 h-10 object-contain"
      />
    </Link>
  );
}
