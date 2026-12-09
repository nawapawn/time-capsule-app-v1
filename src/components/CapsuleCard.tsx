// src/components/CapsuleCard.tsx
"use client";

import React from "react";
import type { Capsule } from "@/types";
import FeedCapsuleCard from "./Home/FeedCapsuleCard";
import { useCapsule } from "@/context/CapsuleContext";

interface CapsuleCardProps {
  capsule: Capsule;
  index?: number;
  onUpdated?: (updated: Capsule) => void;
  onDeleted?: (id: string) => void;
}

export default function CapsuleCard({
  capsule,
  onUpdated,
  onDeleted,
}: CapsuleCardProps) {
  const { toggleBookmark } = useCapsule();

  return (
    <FeedCapsuleCard
      capsule={capsule}
      onBookmark={toggleBookmark}
      size="large"
      showVisibility
      onUpdated={onUpdated}
      onDeleted={onDeleted}
    />
  );
}
