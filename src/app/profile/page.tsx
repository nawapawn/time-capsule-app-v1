// src/app/profile/page.tsx
"use client";

import React, { useState, useMemo, useCallback, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Clock, CalendarDays, Rocket, X, Lock, Trash2 } from "lucide-react";
import Link from "next/link";
import Avatar from "@/components/Avatar";
import CapsuleCard from "@/components/CapsuleCard";
import CreateCapsuleForm from "@/components/CreateCapsuleForm";
import { useAuth } from "@/context/AuthContext";
import type { Capsule } from "@/types";
import toast, { Toaster } from "react-hot-toast";

const NEARBY_THRESHOLD = 0.015;
const Y_OFFSET_DISTANCE = 30;

export default function ProfilePage() {
  const { user, loading: authLoading } = useAuth();
  const [capsules, setCapsules] = useState<Capsule[]>([]);
  const [loadingCapsules, setLoadingCapsules] = useState(true);
  const [selectedCapsule, setSelectedCapsule] = useState<Capsule | null>(null);
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);

  const loadMyCapsules = useCallback(async () => {
    if (!user) {
      setLoadingCapsules(false);
      return;
    }
    setLoadingCapsules(true);
    try {
      const res = await fetch("/api/capsules/mine", { cache: "no-store" });
      if (res.ok) {
        const json = (await res.json()) as { data: Capsule[] };
        setCapsules(json.data || []);
      }
    } catch (err) {
      console.error("Failed to load profile capsules:", err);
    } finally {
      setLoadingCapsules(false);
    }
  }, [user]);

  useEffect(() => {
    if (!authLoading) {
      loadMyCapsules();
    }
  }, [authLoading, loadMyCapsules]);

  const handleDeleteCapsule = async (id: string) => {
    try {
      const res = await fetch(`/api/capsules/${id}`, { method: "DELETE" });
      if (res.ok) {
        setCapsules((prev) => prev.filter((c) => c.id !== id));
        setSelectedCapsule(null);
        toast.success("Capsule deleted");
      }
    } catch {
      toast.error("Failed to delete capsule");
    }
  };

  const timelineYears = useMemo(() => {
    if (!capsules.length) return [];
    const years = capsules.reduce(
      (acc, capsule) => {
        const year = new Date(capsule.unlockAt).getFullYear();
        const ts = new Date(capsule.unlockAt).getTime();
        if (!acc[year]) acc[year] = { minDate: Infinity, maxDate: -Infinity };
        acc[year].minDate = Math.min(acc[year].minDate, ts);
        acc[year].maxDate = Math.max(acc[year].maxDate, ts);
        return acc;
      },
      {} as Record<number, { minDate: number; maxDate: number }>
    );

    const allDates = capsules.map((c) => new Date(c.unlockAt).getTime());
    const globalMin = Math.min(...allDates);
    const globalMax = Math.max(...allDates);
    const totalRange = globalMax - globalMin;

    return Object.entries(years)
      .map(([year, data]) => ({
        year,
        position: totalRange > 0 ? (data.minDate - globalMin) / totalRange : 0.5,
      }))
      .sort((a, b) => parseInt(a.year) - parseInt(b.year));
  }, [capsules]);

  const positionedCapsules = useMemo(() => {
    if (!capsules.length) return [];
    const sorted = capsules
      .map((c) => ({ ...c, timestamp: new Date(c.unlockAt).getTime() }))
      .sort((a, b) => a.timestamp - b.timestamp);

    const minDate = sorted[0].timestamp;
    const maxDate = sorted[sorted.length - 1].timestamp;
    const totalRange = maxDate - minDate;

    if (totalRange <= 0) {
      return sorted.map((c, i) => ({
        ...c,
        position: 0.5,
        yOffset: (i % 2 === 0 ? 1 : -1) * Y_OFFSET_DISTANCE,
      }));
    }

    const positioned = sorted.map((c) => ({
      ...c,
      position: (c.timestamp - minDate) / totalRange,
      yOffset: 0,
    }));

    for (let i = 1; i < positioned.length; i++) {
      const cur = positioned[i];
      const prev = positioned[i - 1];
      if (cur.position - prev.position < NEARBY_THRESHOLD) {
        cur.yOffset =
          prev.yOffset === 0
            ? Y_OFFSET_DISTANCE
            : prev.yOffset === Y_OFFSET_DISTANCE
            ? -Y_OFFSET_DISTANCE
            : Y_OFFSET_DISTANCE;
        if (prev.yOffset === 0) prev.yOffset = -Y_OFFSET_DISTANCE;
      }
    }

    return positioned;
  }, [capsules]);

  if (authLoading) {
    return (
      <main className="min-h-screen bg-white flex items-center justify-center">
        <p className="text-gray-400">Loading profile...</p>
      </main>
    );
  }

  if (!user) {
    return (
      <main className="min-h-screen bg-white flex flex-col items-center justify-center px-6 text-center">
        <h1 className="text-2xl font-bold text-gray-900">Sign in to view your profile</h1>
        <p className="text-gray-500 mt-2 text-sm">
          Access your personal Time-Warp Timeline and private capsules with Google.
        </p>
        <Link
          href="/login"
          className="mt-6 px-6 py-3 rounded-xl bg-gray-900 text-white text-sm font-semibold hover:bg-black transition"
        >
          Continue with Google
        </Link>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-white text-gray-900 relative overflow-hidden px-6 md:pl-24 pt-24 pb-20">
      <Toaster position="top-center" />

      <AnimatePresence>
        {isCreateModalOpen && (
          <CreateCapsuleForm
            onCreate={(created) => setCapsules((prev) => [created, ...prev])}
            onClose={() => setIsCreateModalOpen(false)}
          />
        )}
      </AnimatePresence>

      <div className="max-w-3xl mx-auto relative z-10 pb-20">
        {/* Profile Header */}
        <section className="flex flex-col items-center mb-12">
          <motion.div
            initial={{ scale: 0.85, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            className="w-32 h-32 rounded-full bg-gray-50 flex items-center justify-center border border-gray-200 shadow-md overflow-hidden"
          >
            <Avatar name={user.name} size={120} avatarUrl={user.avatarUrl} />
          </motion.div>

          <h1 className="text-3xl sm:text-4xl font-extrabold mt-5 text-gray-900">
            {user.name}
          </h1>
          <p className="text-sm text-gray-500 mt-1">{user.email}</p>
          {user.tagline && (
            <p className="text-md text-gray-500 italic mt-2 text-center max-w-md font-light">
              “{user.tagline}”
            </p>
          )}

          <div className="mt-6 flex gap-3">
            <Link
              href="/profile/edit"
              className="px-5 py-2.5 rounded-xl bg-white hover:bg-gray-50 text-sm font-medium border border-gray-300 shadow-sm transition text-gray-700"
            >
              Edit Profile
            </Link>

            <button
              type="button"
              onClick={() => setIsCreateModalOpen(true)}
              className="px-5 py-2.5 rounded-xl bg-gray-900 hover:bg-black text-sm font-semibold shadow-md transition text-white inline-flex items-center gap-2"
            >
              <Rocket size={16} /> New Capsule
            </button>
          </div>
        </section>

        {/* Time-Warp Timeline */}
        <section className="mt-10">
          <h2 className="text-xl font-semibold mb-6 flex items-center gap-3 border-b border-gray-200 pb-2">
            <CalendarDays size={20} className="text-violet-600" /> Time-Warp Timeline
          </h2>

          {capsules.length === 0 ? (
            <p className="text-sm text-gray-400 text-center py-8">
              Create your first capsule to plot it on your Time-Warp Timeline.
            </p>
          ) : (
            <div className="relative w-full h-40 mt-8 px-4">
              <div className="absolute inset-x-4 top-0 flex justify-between h-6">
                {timelineYears.map((item) => (
                  <div
                    key={item.year}
                    style={{
                      left: `${(item.position * 100).toFixed(2)}%`,
                      transform: "translateX(-50%)",
                    }}
                    className="absolute text-xs font-bold text-gray-700"
                  >
                    {item.year}
                  </div>
                ))}
              </div>

              <div className="absolute top-1/2 left-4 right-4 h-[2px] -translate-y-1/2 bg-gray-200" />

              <div className="absolute inset-x-4 top-1/2">
                {positionedCapsules.map((capsule) => {
                  const date = new Date(capsule.unlockAt);
                  const label = date.toLocaleDateString("en-US", {
                    day: "numeric",
                    month: "short",
                  });
                  return (
                    <button
                      type="button"
                      key={capsule.id}
                      onClick={() => setSelectedCapsule(capsule)}
                      style={{
                        left: `${(capsule.position * 100).toFixed(2)}%`,
                        transform: `translate(-50%, ${capsule.yOffset}px)`,
                      }}
                      className="flex flex-col items-center group cursor-pointer absolute -top-2.5 z-20"
                    >
                      <span className="w-5 h-5 rounded-full bg-violet-600 border-2 border-white shadow-md group-hover:scale-125 transition" />
                      <span className="text-[11px] font-medium text-gray-500 group-hover:text-violet-600 mt-1 whitespace-nowrap">
                        {label}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
          )}
        </section>

        {/* My Capsules List */}
        <section className="mt-10">
          <h2 className="text-xl font-semibold mb-6 flex items-center gap-3 border-b border-gray-200 pb-2">
            <Clock size={20} className="text-violet-600" /> My Capsules ({capsules.length})
          </h2>

          {loadingCapsules ? (
            <div className="space-y-4">
              <div className="h-56 rounded-2xl bg-gray-100 animate-pulse" />
            </div>
          ) : capsules.length === 0 ? (
            <p className="text-sm text-gray-400 text-center py-8">
              You haven&apos;t created any capsules yet.
            </p>
          ) : (
            <div className="space-y-4">
              {capsules.map((capsule, index) => (
                <div
                  key={capsule.id}
                  onClick={() => setSelectedCapsule(capsule)}
                  className="cursor-pointer"
                >
                  <CapsuleCard capsule={capsule} index={index} />
                </div>
              ))}
            </div>
          )}
        </section>
      </div>

      {/* Capsule Detail Modal */}
      <AnimatePresence>
        {selectedCapsule && (
          <motion.div
            className="fixed inset-0 bg-black/30 backdrop-blur-sm flex items-center justify-center z-50 p-4"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setSelectedCapsule(null)}
          >
            <motion.div
              className="rounded-3xl p-7 max-w-md w-full relative bg-white border border-gray-100 shadow-2xl"
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              onClick={(e) => e.stopPropagation()}
            >
              <button
                aria-label="Close modal"
                className="absolute top-4 right-4 text-gray-500 hover:text-gray-900 transition"
                onClick={() => setSelectedCapsule(null)}
              >
                <X size={22} />
              </button>

              <h3 className="text-2xl font-bold mb-2 text-violet-700 pr-6">
                {selectedCapsule.title}
              </h3>

              <div className="flex items-center gap-3 text-xs text-gray-500 mb-4 border-b border-gray-100 pb-3">
                <span>
                  {selectedCapsule.isLocked ? "LOCKED until:" : "UNLOCKED on:"}{" "}
                  {new Date(selectedCapsule.unlockAt).toLocaleDateString("en-US", {
                    day: "numeric",
                    month: "long",
                    year: "numeric",
                  })}
                </span>
                <span
                  className={`px-2 py-0.5 rounded-full font-semibold ${
                    selectedCapsule.visibility === "public"
                      ? "bg-violet-100 text-violet-700"
                      : "bg-pink-100 text-pink-700"
                  }`}
                >
                  {selectedCapsule.visibility.toUpperCase()}
                </span>
              </div>

              {selectedCapsule.isLocked ? (
                <div className="bg-amber-50 p-5 rounded-2xl flex flex-col items-center justify-center text-amber-800 font-semibold border border-amber-200 mt-2 text-center">
                  <Lock size={24} className="mb-2" />
                  <p className="text-base">Contents are securely time-locked.</p>
                  <p className="text-xs font-normal text-amber-700 mt-1">
                    Check back on{" "}
                    {new Date(selectedCapsule.unlockAt).toLocaleString()}
                  </p>
                </div>
              ) : (
                <div className="mt-2 max-h-72 overflow-y-auto">
                  <p className="text-gray-700 text-sm whitespace-pre-wrap leading-relaxed">
                    {selectedCapsule.content}
                  </p>
                </div>
              )}

              <div className="mt-6 pt-4 border-t border-gray-100 flex justify-end">
                <button
                  type="button"
                  onClick={() => handleDeleteCapsule(selectedCapsule.id)}
                  className="inline-flex items-center gap-1.5 text-xs font-semibold text-red-600 hover:bg-red-50 px-3 py-2 rounded-lg transition"
                >
                  <Trash2 className="w-4 h-4" /> Delete Capsule
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </main>
  );
}
