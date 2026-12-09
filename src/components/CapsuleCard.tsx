// src/components/CapsuleCard.tsx
"use client";

import React from "react";
import type { Capsule } from "@/types";
import FeedCapsuleCard from "./Home/FeedCapsuleCard";
import { useCapsule } from "@/context/CapsuleContext";

interface CapsuleCardProps {
  capsule: Capsule;
  index?: number;
}

/**
 * Unified Capsule Card — delegates directly to FeedCapsuleCard so
 * Feed, Search, Saved, and Profile always share the exact same UI/UX
 * and auto-adapting Instagram aspect ratios.
 */
export default function CapsuleCard({ capsule }: CapsuleCardProps) {
  const { toggleBookmark } = useCapsule();

  return (
    <FeedCapsuleCard
      capsule={capsule}
      onBookmark={toggleBookmark}
      size="large"
      showVisibility
    />
  );
}
