"use client";

import React, { useMemo } from "react";
import { motion } from "framer-motion";
import { Sparkles, BarChart3 } from "lucide-react";
import type { Capsule } from "@/types";
import { IOS_EASE } from "@/lib/motion";

interface MoodInsightsCardProps {
  capsules: Capsule[];
}

const MOOD_BAR_COLORS: Record<string, string> = {
  Happy: "#F59E0B",
  Sad: "#3B82F6",
  Excited: "#EC4899",
  Calm: "#10B981",
  Angry: "#EF4444",
  Tired: "#6B7280",
};

const FALLBACK_COLORS = [
  "#7657E8",
  "#A86BFF",
  "#8B5CF6",
  "#06B6D4",
  "#F97316",
  "#14B8A6",
];

export default function MoodInsightsCard({ capsules }: MoodInsightsCardProps) {
  const insights = useMemo(() => {
    if (capsules.length === 0) return null;

    const map = new Map<
      string,
      { name: string; emoji: string; count: number; color: string }
    >();

    capsules.forEach((c, idx) => {
      const key = c.mood.name;
      const existing = map.get(key);
      if (existing) {
        existing.count += 1;
      } else {
        map.set(key, {
          name: c.mood.name,
          emoji: c.mood.emoji || "✨",
          count: 1,
          color:
            MOOD_BAR_COLORS[key] ||
            FALLBACK_COLORS[idx % FALLBACK_COLORS.length],
        });
      }
    });

    const items = Array.from(map.values())
      .sort((a, b) => b.count - a.count)
      .map((item) => ({
        ...item,
        percent: Math.round((item.count / capsules.length) * 100),
      }));

    const currentYear = new Date().getFullYear();
    const thisYearCount = capsules.filter(
      (c) => new Date(c.createdAt).getFullYear() === currentYear
    ).length;

    return {
      items,
      topMood: items[0],
      currentYear,
      thisYearCount,
    };
  }, [capsules]);

  if (!insights) return null;

  return (
    <section className="w-full max-w-2xl mx-auto rounded-2xl bg-white dark:bg-neutral-900 border border-[#E9E7F2] dark:border-neutral-800 p-5 sm:p-6 shadow-xs space-y-4">
      <div className="flex items-center justify-between gap-3 flex-wrap">
        <div className="flex items-center gap-2">
          <span className="w-8 h-8 rounded-xl bg-[#F1EDFF] dark:bg-violet-950/60 text-[#7657E8] dark:text-violet-300 flex items-center justify-center">
            <BarChart3 className="w-4 h-4" />
          </span>
          <div>
            <h2 className="text-sm sm:text-base font-bold text-[#111827] dark:text-white leading-tight">
              Memory Wrapped · Mood Insights
            </h2>
            <p className="text-[11px] text-[#6B7280] dark:text-neutral-400">
              {insights.thisYearCount} memories sealed in {insights.currentYear}
            </p>
          </div>
        </div>

        <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#F1EDFF] dark:bg-violet-950/60 text-[#7657E8] dark:text-violet-300 text-xs font-semibold">
          <Sparkles className="w-3.5 h-3.5" />
          Top Mood: {insights.topMood.emoji} {insights.topMood.name} ({insights.topMood.percent}%)
        </span>
      </div>

      {/* Segmented Animated Progress Bar */}
      <div className="h-3 w-full rounded-full bg-[#F3F2F8] dark:bg-neutral-800 overflow-hidden flex gap-0.5 p-0.5">
        {insights.items.map((item) => (
          <motion.div
            key={item.name}
            initial={{ width: 0 }}
            animate={{ width: `${Math.max(item.percent, 4)}%` }}
            transition={{ duration: 0.65, ease: IOS_EASE }}
            style={{ backgroundColor: item.color }}
            title={`${item.emoji} ${item.name}: ${item.percent}% (${item.count})`}
            className="h-full first:rounded-l-full last:rounded-r-full"
          />
        ))}
      </div>

      {/* Breakdown Chips */}
      <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
        {insights.items.map((item) => (
          <div
            key={item.name}
            className="flex items-center justify-between gap-2 px-3 py-2 rounded-xl bg-[#F8F9FC] dark:bg-neutral-800/70 border border-[#E9E7F2]/70 dark:border-neutral-800"
          >
            <div className="flex items-center gap-2 min-w-0">
              <span
                className="w-2.5 h-2.5 rounded-full shrink-0"
                style={{ backgroundColor: item.color }}
              />
              <span className="text-xs font-semibold text-[#111827] dark:text-neutral-100 truncate">
                {item.emoji} {item.name}
              </span>
            </div>
            <span className="text-xs font-bold text-[#7657E8] dark:text-violet-300 tabular-nums shrink-0">
              {item.percent}%
            </span>
          </div>
        ))}
      </div>
    </section>
  );
}
