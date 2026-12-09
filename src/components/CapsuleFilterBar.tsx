// src/components/CapsuleFilterBar.tsx
"use client";

import React from "react";
import { moodOptions } from "@/types";
import { Lock, Unlock, Sparkles, Flame, Clock } from "lucide-react";

interface CapsuleFilterBarProps {
  selectedMood: string;
  onMoodChange: (mood: string) => void;
  status: "all" | "locked" | "unlocked";
  onStatusChange: (status: "all" | "locked" | "unlocked") => void;
  sort?: "latest" | "popular";
  onSortChange?: (sort: "latest" | "popular") => void;
}

export default function CapsuleFilterBar({
  selectedMood,
  onMoodChange,
  status,
  onStatusChange,
  sort,
  onSortChange,
}: CapsuleFilterBarProps) {
  return (
    <div className="w-full space-y-3 bg-white/80 dark:bg-neutral-900/80 backdrop-blur-md p-4 rounded-2xl border border-gray-100 dark:border-neutral-800 shadow-sm">
      {/* Row 1: Status & Sort */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="inline-flex items-center gap-1 p-1 rounded-xl bg-gray-100 dark:bg-neutral-800">
          {(
            [
              { id: "all", label: "All", icon: Sparkles },
              { id: "locked", label: "Locked", icon: Lock },
              { id: "unlocked", label: "Unlocked", icon: Unlock },
            ] as const
          ).map((item) => {
            const Icon = item.icon;
            const active = status === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onStatusChange(item.id)}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition ${
                  active
                    ? "bg-white dark:bg-neutral-950 text-gray-900 dark:text-white shadow-sm"
                    : "text-gray-500 dark:text-neutral-400 hover:text-gray-900 dark:hover:text-white"
                }`}
              >
                <Icon className="w-3.5 h-3.5" />
                {item.label}
              </button>
            );
          })}
        </div>

        {sort && onSortChange && (
          <div className="inline-flex items-center gap-1 p-1 rounded-xl bg-gray-100 dark:bg-neutral-800">
            <button
              type="button"
              onClick={() => onSortChange("latest")}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition ${
                sort === "latest"
                  ? "bg-white dark:bg-neutral-950 text-gray-900 dark:text-white shadow-sm"
                  : "text-gray-500 dark:text-neutral-400 hover:text-gray-900 dark:hover:text-white"
              }`}
            >
              <Clock className="w-3.5 h-3.5" /> Latest
            </button>
            <button
              type="button"
              onClick={() => onSortChange("popular")}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition ${
                sort === "popular"
                  ? "bg-white dark:bg-neutral-950 text-gray-900 dark:text-white shadow-sm"
                  : "text-gray-500 dark:text-neutral-400 hover:text-gray-900 dark:hover:text-white"
              }`}
            >
              <Flame className="w-3.5 h-3.5" /> Popular
            </button>
          </div>
        )}
      </div>

      {/* Row 2: Mood Pills */}
      <div className="flex items-center gap-2 overflow-x-auto pb-1">
        <button
          type="button"
          onClick={() => onMoodChange("all")}
          className={`px-3 py-1.5 rounded-full text-xs font-semibold flex-shrink-0 transition ${
            selectedMood === "all"
              ? "bg-violet-600 text-white shadow-sm"
              : "bg-gray-100 dark:bg-neutral-800 text-gray-600 dark:text-neutral-300 hover:bg-gray-200 dark:hover:bg-neutral-700"
          }`}
        >
          All Moods
        </button>
        {moodOptions.map((m) => {
          const active = selectedMood.toLowerCase() === m.name.toLowerCase();
          return (
            <button
              key={m.name}
              type="button"
              onClick={() => onMoodChange(m.name)}
              className={`px-3 py-1.5 rounded-full text-xs font-semibold flex-shrink-0 transition ${
                active
                  ? "bg-violet-600 text-white shadow-sm"
                  : "bg-gray-100 dark:bg-neutral-800 text-gray-600 dark:text-neutral-300 hover:bg-gray-200 dark:hover:bg-neutral-700"
              }`}
            >
              {m.emoji} {m.name}
            </button>
          );
        })}
      </div>
    </div>
  );
}
