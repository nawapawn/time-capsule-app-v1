// src/components/CapsuleCard.tsx
"use client";

import React, { useEffect, useState } from "react";
import { Lock, Unlock, Eye, Globe, Shield } from "lucide-react";
import type { Capsule } from "@/types";
import { formatCountdown, formatViews } from "@/utils/capsuleUtils";
import ProfileAvatar from "./ProfileAvatar";
import CapsuleImages from "./CapsuleImages";

interface CapsuleCardProps {
  capsule: Capsule;
  index?: number;
}

export default function CapsuleCard({ capsule }: CapsuleCardProps) {
  const [countdown, setCountdown] = useState(() =>
    formatCountdown(capsule.unlockAt)
  );

  useEffect(() => {
    const interval = setInterval(() => {
      setCountdown(formatCountdown(capsule.unlockAt));
    }, 1000);
    return () => clearInterval(interval);
  }, [capsule.unlockAt]);

  const isLocked = new Date(capsule.unlockAt).getTime() > Date.now();
  const unlockLabel = new Date(capsule.unlockAt).toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });

  return (
    <div className="bg-white rounded-2xl border border-gray-200 overflow-hidden shadow-sm hover:shadow-md transition-all">
      {/* Cover / Multi-Image Gallery */}
      <div className="relative w-full bg-gradient-to-br from-slate-100/70 to-violet-50/70 dark:from-neutral-900 dark:to-violet-950/40 p-3 overflow-hidden">
        {capsule.images && capsule.images.length > 0 ? (
          <CapsuleImages
            images={capsule.images}
            imageSize={capsule.imageSize}
            alt={capsule.title}
            blurred={isLocked}
          />
        ) : (
          <div className="h-28 w-full flex items-center justify-center text-violet-300 dark:text-violet-700">
            {isLocked ? <Lock className="w-8 h-8" /> : <Unlock className="w-8 h-8" />}
          </div>
        )}

        {/* Mood */}
        <div className="absolute top-3 right-3 bg-white/95 px-2.5 py-1 rounded-full shadow-sm border border-gray-100">
          <span className={`text-xs font-semibold px-1.5 py-0.5 rounded-full ${capsule.mood.color}`}>
            {capsule.mood.emoji} {capsule.mood.name}
          </span>
        </div>

        {/* Lock overlay */}
        {isLocked ? (
          <div className="absolute inset-0 bg-black/40 flex flex-col items-center justify-center text-white text-center p-4">
            <Lock className="w-7 h-7 mb-2" />
            <p className="text-sm font-semibold">Locked · Opens on {unlockLabel}</p>
            <span className="mt-2 inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-white/20 backdrop-blur-sm text-xs">
              {capsule.visibility === "public" ? (
                <>
                  <Globe className="w-3 h-3" /> Public
                </>
              ) : (
                <>
                  <Shield className="w-3 h-3" /> Private
                </>
              )}
            </span>
          </div>
        ) : (
          <div className="absolute bottom-3 left-3 inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-emerald-600/90 text-white text-xs font-semibold">
            <Unlock className="w-3.5 h-3.5" /> Unlocked
          </div>
        )}
      </div>

      {/* Info */}
      <div className="p-4 space-y-2">
        <h3 className="text-lg font-bold text-gray-900">{capsule.title}</h3>
        <div className="flex items-center gap-2">
          <ProfileAvatar src={capsule.creatorAvatar} size={24} />
          <span className="text-xs text-gray-600 font-medium">{capsule.creator}</span>
        </div>
        <div className="flex items-center justify-between pt-2 border-t border-gray-100 text-xs">
          <span className="font-semibold text-violet-600">
            {isLocked ? `Opening in: ${countdown}` : "Opened"}
          </span>
          <span className="flex items-center gap-1 text-gray-400">
            <Eye className="w-3.5 h-3.5" /> {formatViews(capsule.views)}
          </span>
        </div>
      </div>
    </div>
  );
}
