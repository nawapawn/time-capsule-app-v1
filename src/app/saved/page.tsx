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
    <div className="min-h-screen bg-gray-50 flex flex-col items-center pt-20 md:pl-24 px-4 pb-20">
      <Toaster position="top-center" />
      <h1 className="text-3xl sm:text-4xl font-bold text-center mb-6 text-gray-900">
        Saved Capsules
      </h1>

      {!authLoading && !user ? (
        <div className="text-center py-16 px-6 bg-white rounded-3xl border border-gray-100 max-w-md w-full shadow-sm">
          <Bookmark className="w-10 h-10 text-violet-500 mx-auto mb-3" />
          <p className="text-gray-700 font-semibold">Sign in to view saved capsules</p>
          <Link
            href="/login"
            className="inline-block mt-4 px-5 py-2.5 rounded-xl bg-gray-900 text-white text-sm font-semibold hover:bg-black transition"
          >
            Continue with Google
          </Link>
        </div>
      ) : loading ? (
        <p className="text-gray-400 mt-10">Loading saved capsules...</p>
      ) : savedData.length === 0 ? (
        <p className="text-gray-400 text-base text-center mt-10">
          You have no saved capsules yet. Bookmark capsules from the feed to see them here.
        </p>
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
