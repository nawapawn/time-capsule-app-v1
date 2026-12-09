// src/app/search/page.tsx
"use client";

import React, { useState, useEffect } from "react";
import FeedCapsuleCard from "@/components/Home/FeedCapsuleCard";
import ShareButton from "@/components/Home/ShareButton";
import CapsuleFilterBar from "@/components/CapsuleFilterBar";
import { useCapsule } from "@/context/CapsuleContext";
import type { Capsule } from "@/types";
import { motion } from "framer-motion";
import { Search } from "lucide-react";
import { Toaster } from "react-hot-toast";

export default function SearchPage() {
  const { toggleBookmark } = useCapsule();
  const [query, setQuery] = useState("");
  const [selectedMood, setSelectedMood] = useState("all");
  const [status, setStatus] = useState<"all" | "locked" | "unlocked">("all");
  const [sort, setSort] = useState<"latest" | "popular">("latest");
  const [results, setResults] = useState<Capsule[]>([]);
  const [loading, setLoading] = useState(true);
  const [shareCapsuleId, setShareCapsuleId] = useState<string | null>(null);

  useEffect(() => {
    const controller = new AbortController();
    const timer = setTimeout(async () => {
      setLoading(true);
      try {
        const params = new URLSearchParams({ limit: "30", sort, status });
        if (query.trim()) params.set("q", query.trim());
        if (selectedMood !== "all") params.set("mood", selectedMood);

        const res = await fetch(`/api/capsules?${params.toString()}`, {
          signal: controller.signal,
          cache: "no-store",
        });
        if (res.ok) {
          const json = (await res.json()) as { data: Capsule[] };
          setResults(json.data || []);
        }
      } catch (err) {
        if ((err as Error).name !== "AbortError") {
          console.error("Search error:", err);
        }
      } finally {
        setLoading(false);
      }
    }, 250);

    return () => {
      clearTimeout(timer);
      controller.abort();
    };
  }, [query, selectedMood, status, sort]);

  const handleBookmark = async (capsule: Capsule) => {
    await toggleBookmark(capsule);
    setResults((prev) =>
      prev.map((c) =>
        c.id === capsule.id ? { ...c, bookmarked: !c.bookmarked } : c
      )
    );
  };

  const hasActiveFilters =
    query.trim().length > 0 ||
    selectedMood !== "all" ||
    status !== "all" ||
    sort !== "latest";

  return (
    <div className="min-h-screen overflow-x-hidden bg-[#F8F9FC] dark:bg-neutral-950 p-4 pt-20 md:pl-24 pb-24 flex flex-col items-center transition-colors">
      <Toaster position="top-center" />
      <h1 className="text-2xl sm:text-4xl font-bold text-center mb-5 text-gray-900 dark:text-white">
        Search Capsules
      </h1>

      <div className="w-full max-w-3xl mb-4 relative">
        <Search className="w-5 h-5 text-gray-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
        <input
          type="text"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search by title, creator, or mood..."
          className="w-full pl-11 pr-4 py-3 rounded-xl border border-gray-200 dark:border-neutral-800 bg-white dark:bg-neutral-900 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-violet-500 shadow-sm text-sm sm:text-base"
        />
      </div>

      <div className="w-full max-w-3xl mb-5">
        <CapsuleFilterBar
          selectedMood={selectedMood}
          onMoodChange={setSelectedMood}
          status={status}
          onStatusChange={setStatus}
          sort={sort}
          onSortChange={setSort}
        />
      </div>

      <div className="w-full max-w-6xl flex items-center justify-between mb-4 px-1 text-xs sm:text-sm text-gray-500 dark:text-neutral-400">
        <span>
          {loading
            ? "Searching capsules..."
            : `${results.length} ${results.length === 1 ? "result" : "results"}`}
        </span>
        {hasActiveFilters && (
          <button
            type="button"
            onClick={() => {
              setQuery("");
              setSelectedMood("all");
              setStatus("all");
              setSort("latest");
            }}
            className="text-[#7657E8] font-semibold hover:underline"
          >
            Clear filters
          </button>
        )}
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 w-full max-w-6xl">
        {results.length > 0
          ? results.map((c) => (
              <motion.div
                key={c.id}
                whileHover={{ y: -4 }}
                transition={{ type: "spring", stiffness: 300, damping: 22 }}
              >
                <FeedCapsuleCard
                  capsule={c}
                  onBookmark={handleBookmark}
                  onShare={(cap) => setShareCapsuleId(cap.id)}
                  size="large"
                />
              </motion.div>
            ))
          : !loading && (
              <p className="text-center text-gray-400 col-span-full py-12">
                No public capsules found.
              </p>
            )}
      </div>

      {shareCapsuleId && (
        <ShareButton
          capsuleId={shareCapsuleId}
          onDone={() => setShareCapsuleId(null)}
        />
      )}
    </div>
  );
}
