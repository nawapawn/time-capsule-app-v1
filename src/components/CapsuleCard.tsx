// src/components/CapsuleCard.tsx
"use client";

import React, { useEffect, useState } from "react";
import { Lock, Unlock, Eye, Globe, Shield, Sparkles } from "lucide-react";
import type { Capsule } from "@/types";
import { formatCountdown, formatViews } from "@/utils/capsuleUtils";
import ProfileAvatar from "./ProfileAvatar";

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
  const images = capsule.images && capsule.images.length > 0 ? capsule.images : [];
  const unlockLabel = new Date(capsule.unlockAt).toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });

  return (
    <article className="bg-white dark:bg-neutral-900 rounded-[18px] border border-[#E9E7F2] dark:border-neutral-800 shadow-[0_6px_24px_-8px_rgba(17,24,39,0.08)] hover:shadow-md overflow-hidden transition-all">
      {/* Header */}
      <div className="flex items-center justify-between px-4 py-3">
        <div className="flex items-center gap-2.5 min-w-0">
          <ProfileAvatar src={capsule.creatorAvatar} alt={capsule.creator} size={34} />
          <div className="min-w-0">
            <p className="text-sm font-bold text-[#111827] dark:text-white truncate">
              {capsule.creator}
            </p>
            <p className="text-xs text-[#6B7280] dark:text-neutral-400">
              {unlockLabel}
            </p>
          </div>
        </div>

        <span
          className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-semibold ${
            capsule.visibility === "public"
              ? "bg-[#F1EDFF] text-[#7657E8]"
              : "bg-gray-100 dark:bg-neutral-800 text-[#6B7280] dark:text-neutral-300"
          }`}
        >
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

      {/* Hero Media */}
      <div className="px-3 sm:px-4">
        <div className="relative w-full aspect-[16/9] max-h-[300px] rounded-2xl overflow-hidden bg-gradient-to-br from-[#F1EDFF] via-indigo-50 to-[#FCE7F3] dark:from-violet-950/60 dark:via-neutral-900 dark:to-fuchsia-950/40">
          {images.length > 1 && (
            <div className="absolute top-3 left-3 z-20 px-2.5 py-0.5 rounded-full bg-[#111827]/70 text-white text-[11px] font-semibold">
              1 / {images.length}
            </div>
          )}

          {capsule.mood && (
            <div className="absolute top-3 right-3 z-20 bg-white/95 dark:bg-neutral-900/95 px-2.5 py-1 rounded-full shadow-sm border border-[#E9E7F2] dark:border-neutral-800">
              <span className={`text-xs font-semibold px-1 rounded-full ${capsule.mood.color}`}>
                {capsule.mood.emoji} {capsule.mood.name}
              </span>
            </div>
          )}

          {images[0] ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={images[0]}
              alt={capsule.title}
              loading="lazy"
              decoding="async"
              className={`w-full h-full object-cover object-center ${
                isLocked ? "blur-[4px] scale-[1.03]" : ""
              }`}
            />
          ) : (
            <div className="w-full h-full flex items-center justify-center text-[#7657E8]/40">
              {isLocked ? <Lock className="w-10 h-10" /> : <Unlock className="w-10 h-10" />}
            </div>
          )}

          {isLocked && (
            <div className="absolute inset-0 z-10 bg-[#7657E8]/20 backdrop-blur-[2px] flex items-center justify-center">
              <div className="w-14 h-14 rounded-full bg-[#7657E8]/90 ring-4 ring-[#F1EDFF]/80 text-white flex items-center justify-center shadow-xl">
                <Lock className="w-6 h-6" />
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Info & Status Pill */}
      <div className="p-4 space-y-3">
        <div className="flex items-center justify-between gap-2">
          <h3 className="text-base font-bold text-[#111827] dark:text-white truncate">
            {capsule.title}
          </h3>
          <span className="inline-flex items-center gap-1 text-xs text-[#6B7280] shrink-0">
            <Eye className="w-3.5 h-3.5" /> {formatViews(capsule.views)}
          </span>
        </div>

        <div className="w-full flex items-center gap-2 px-3.5 py-2 rounded-xl bg-[#F1EDFF] dark:bg-violet-950/60 text-[#7657E8] dark:text-violet-300 text-xs font-semibold">
          {isLocked ? (
            <>
              <Lock className="w-3.5 h-3.5 shrink-0" />
              <span>Locked · Opens in {countdown}</span>
            </>
          ) : (
            <>
              <Sparkles className="w-3.5 h-3.5 shrink-0" />
              <span>Opened · Tap to view</span>
            </>
          )}
        </div>
      </div>
    </article>
  );
}
