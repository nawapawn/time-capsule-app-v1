// src/app/search/page.tsx
"use client";

import React, { useState, useEffect } from "react";
import FeedCapsuleCard from "@/components/Home/FeedCapsuleCard";
import ShareButton from "@/components/Home/ShareButton";
import { useCapsule } from "@/context/CapsuleContext";
import type { Capsule } from "@/types";
import { motion } from "framer-motion";
import { Search } from "lucide-react";
import { Toaster } from "react-hot-toast";

export default function SearchPage() {
  const { toggleBookmark } = useCapsule();
  const [query, setQuery] = useState("");
  const [results, setResults] = useState<Capsule[]>([]);
  const [loading, setLoading] = useState(true);
  const [shareCapsuleId, setShareCapsuleId] = useState<string | null>(null);

  useEffect(() => {
    const controller = new AbortController();
    const timer = setTimeout(async () => {
      setLoading(true);
      try {
        const params = new URLSearchParams({ limit: "30" });
        if (query.trim()) params.set("q", query.trim());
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
  }, [query]);

  const handleBookmark = async (capsule: Capsule) => {
    await toggleBookmark(capsule);
    setResults((prev) =>
      prev.map((c) =>
        c.id === capsule.id ? { ...c, bookmarked: !c.bookmarked } : c
      )
    );
  };

  return (
    <div className="min-h-screen bg-gray-50 p-4 pt-20 md:pl-24 pb-20 flex flex-col items-center">
      <Toaster position="top-center" />
      <h1 className="text-3xl sm:text-4xl font-bold text-center mb-6 text-gray-900">
        Search Capsules
      </h1>

      <div className="w-full max-w-xl mb-8 relative">
        <Search className="w-5 h-5 text-gray-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
        <input
          type="text"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search by title, creator, or mood..."
          className="w-full pl-11 pr-4 py-3 rounded-xl border border-gray-200 bg-white focus:outline-none focus:ring-2 focus:ring-violet-500 shadow-sm"
        />
      </div>

      {loading && (
        <p className="text-gray-500 text-sm mb-4">Searching capsules...</p>
      )}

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
