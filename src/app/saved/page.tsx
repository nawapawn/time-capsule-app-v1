// src/app/saved/page.tsx
"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import FeedCapsuleCard from "@/components/Home/FeedCapsuleCard";
import ShareButton from "@/components/Home/ShareButton";
import { useCapsule } from "@/context/CapsuleContext";
import { useAuth } from "@/context/AuthContext";
import { motion } from "framer-motion";
import { Bookmark } from "lucide-react";
import { Toaster } from "react-hot-toast";

export default function SavedPage() {
  const { user, loading: authLoading } = useAuth();
  const { savedData, refreshSaved, toggleBookmark } = useCapsule();
  const [loading, setLoading] = useState(true);
  const [shareCapsuleId, setShareCapsuleId] = useState<string | null>(null);

  useEffect(() => {
    if (authLoading) return;
    if (!user) {
      setLoading(false);
      return;
    }
    refreshSaved().finally(() => setLoading(false));
  }, [user, authLoading, refreshSaved]);

  return (
    <div className="min-h-screen overflow-x-hidden bg-[#F8F9FC] dark:bg-neutral-950 flex flex-col items-center pt-20 md:pl-24 px-4 pb-24 transition-colors">
      <Toaster position="top-center" />
      <h1 className="text-2xl sm:text-4xl font-bold text-center mb-6 text-gray-900 dark:text-white">
        Saved Capsules
      </h1>

      {!authLoading && !user ? (
        <div className="text-center py-12 px-6 bg-white dark:bg-neutral-900 rounded-3xl border border-[#E9E7F2] dark:border-neutral-800 max-w-md w-full shadow-sm space-y-4">
          <div className="w-14 h-14 rounded-2xl bg-[#F1EDFF] text-[#7657E8] flex items-center justify-center mx-auto">
            <Bookmark className="w-7 h-7" />
          </div>
          <div>
            <p className="text-gray-900 dark:text-white font-bold text-lg">
              Sign in to view saved capsules
            </p>
            <p className="text-gray-500 dark:text-neutral-400 text-sm mt-1">
              Bookmark interesting capsules from the community to revisit when they unlock.
            </p>
          </div>
          <div className="flex flex-col gap-2.5 pt-2">
            <Link
              href="/login"
              className="w-full py-3 rounded-xl bg-gray-900 dark:bg-white text-white dark:text-gray-900 text-sm font-semibold hover:opacity-90 transition"
            >
              Continue with Google
            </Link>
            <Link
              href="/feed"
              className="w-full py-3 rounded-xl border border-[#E9E7F2] dark:border-neutral-700 text-gray-700 dark:text-neutral-200 text-sm font-semibold hover:bg-gray-50 dark:hover:bg-neutral-800 transition"
            >
              Explore Feed →
            </Link>
          </div>
        </div>
      ) : loading ? (
        <p className="text-gray-400 mt-10">Loading saved capsules...</p>
      ) : savedData.length === 0 ? (
        <div className="text-center py-12 px-6 bg-white dark:bg-neutral-900 rounded-3xl border border-[#E9E7F2] dark:border-neutral-800 max-w-md w-full shadow-sm space-y-4">
          <div className="w-14 h-14 rounded-2xl bg-[#F1EDFF] text-[#7657E8] flex items-center justify-center mx-auto">
            <Bookmark className="w-7 h-7" />
          </div>
          <div>
            <p className="text-gray-900 dark:text-white font-bold text-lg">
              No saved capsules yet
            </p>
            <p className="text-gray-500 dark:text-neutral-400 text-sm mt-1">
              Save interesting capsules from the community to read later.
            </p>
          </div>
          <Link
            href="/feed"
            className="inline-flex items-center justify-center w-full py-3 rounded-xl bg-gray-900 dark:bg-white text-white dark:text-gray-900 text-sm font-semibold hover:opacity-90 transition"
          >
            Explore Feed →
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 w-full max-w-6xl">
          {savedData.map((c) => (
            <motion.div
              key={c.id}
              whileHover={{ y: -4 }}
              transition={{ type: "spring", stiffness: 300, damping: 22 }}
            >
              <FeedCapsuleCard
                capsule={{ ...c, bookmarked: true }}
                onBookmark={() => toggleBookmark(c)}
                onShare={(cap) => setShareCapsuleId(cap.id)}
                size="large"
              />
            </motion.div>
          ))}
        </div>
      )}

      {shareCapsuleId && (
        <ShareButton
          capsuleId={shareCapsuleId}
          onDone={() => setShareCapsuleId(null)}
        />
      )}
    </div>
  );
}
