// src/app/profile/page.tsx
"use client";

import React, { useState, useMemo, useCallback, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Clock,
  CalendarDays,
  Rocket,
  X,
  Lock,
  Unlock,
  Trash2,
  Eye,
  Archive,
  ExternalLink,
  Pencil,
  Globe,
  Shield,
} from "lucide-react";
import Link from "next/link";
import Avatar from "@/components/Avatar";
import CapsuleCard from "@/components/CapsuleCard";
import CreateCapsuleForm from "@/components/CreateCapsuleForm";
import ConfirmationModal from "@/components/ConfirmationModal";
import MoodInsightsCard from "@/components/MoodInsightsCard";
import { useAuth } from "@/context/AuthContext";
import { formatCountdown, formatViews } from "@/utils/capsuleUtils";
import type { Capsule } from "@/types";
import toast, { Toaster } from "react-hot-toast";

const NEARBY_THRESHOLD = 0.015;
const Y_OFFSET_DISTANCE = 30;

export default function ProfilePage() {
  const { user, loading: authLoading } = useAuth();
  const [capsules, setCapsules] = useState<Capsule[]>([]);
  const [loadingCapsules, setLoadingCapsules] = useState(true);
  const [selectedCapsule, setSelectedCapsule] = useState<Capsule | null>(null);
  const [editingCapsuleId, setEditingCapsuleId] = useState<string | null>(null);
  const [deletingCapsuleId, setDeletingCapsuleId] = useState<string | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);
  const [deleteError, setDeleteError] = useState<string | null>(null);
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const [nextCountdown, setNextCountdown] = useState("");

  useEffect(() => {
    try {
      const cached = localStorage.getItem("mc_my_capsules_cache");
      if (cached) {
        setCapsules(JSON.parse(cached) as Capsule[]);
        setLoadingCapsules(false);
      }
    } catch {
      // ignore
    }
  }, []);

  const loadMyCapsules = useCallback(async () => {
    if (!user) {
      setLoadingCapsules(false);
      return;
    }
    try {
      const res = await fetch("/api/capsules/mine", { cache: "no-store" });
      if (res.ok) {
        const json = (await res.json()) as { data: Capsule[] };
        const nextList = json.data || [];
        setCapsules(nextList);
        try {
          localStorage.setItem("mc_my_capsules_cache", JSON.stringify(nextList));
        } catch {
          // ignore
        }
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

  // Personal Dashboard Stats
  const stats = useMemo(() => {
    const now = Date.now();
    let locked = 0;
    let unlocked = 0;
    let totalViews = 0;
    let nextOpening: Capsule | null = null;

    for (const c of capsules) {
      totalViews += c.views ?? 0;
      const unlockTs = new Date(c.unlockAt).getTime();
      if (unlockTs > now) {
        locked++;
        if (
          !nextOpening ||
          unlockTs < new Date(nextOpening.unlockAt).getTime()
        ) {
          nextOpening = c;
        }
      } else {
        unlocked++;
      }
    }

    return {
      total: capsules.length,
      locked,
      unlocked,
      totalViews,
      nextOpening,
    };
  }, [capsules]);

  useEffect(() => {
    if (!stats.nextOpening) {
      setNextCountdown("");
      return;
    }
    const update = () =>
      setNextCountdown(formatCountdown(stats.nextOpening!.unlockAt));
    update();
    const t = setInterval(update, 1000);
    return () => clearInterval(t);
  }, [stats.nextOpening]);

  const handleConfirmDeleteCapsule = async () => {
    if (!deletingCapsuleId || isDeleting) return;
    setIsDeleting(true);
    setDeleteError(null);
    try {
      const res = await fetch(`/api/capsules/${deletingCapsuleId}`, {
        method: "DELETE",
      });
      if (res.ok) {
        setCapsules((prev) => prev.filter((c) => c.id !== deletingCapsuleId));
        setSelectedCapsule(null);
        setDeletingCapsuleId(null);
        toast.success("Capsule deleted");
      } else {
        setDeleteError("Failed to delete capsule. Please try again.");
      }
    } catch {
      setDeleteError("Network error while deleting capsule.");
    } finally {
      setIsDeleting(false);
    }
  };

  const handleTogglePrivacy = async (capsule: Capsule) => {
    const nextVisibility = capsule.visibility === "private" ? "public" : "private";
    try {
      const res = await fetch(`/api/capsules/${capsule.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ visibility: nextVisibility }),
      });
      if (res.ok) {
        const json = (await res.json()) as { capsule?: Capsule };
        if (json.capsule) {
          setCapsules((prev) =>
            prev.map((c) => (c.id === capsule.id ? json.capsule! : c))
          );
          setSelectedCapsule(json.capsule);
          toast.success(
            nextVisibility === "private"
              ? "Capsule archived as Private"
              : "Capsule set to Public"
          );
        }
      }
    } catch {
      toast.error("Failed to update privacy");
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
      <main className="min-h-screen bg-white dark:bg-neutral-950 flex items-center justify-center">
        <p className="text-gray-400">Loading profile...</p>
      </main>
    );
  }

  if (!user) {
    return (
      <main className="min-h-screen bg-white dark:bg-neutral-950 flex flex-col items-center justify-center px-6 text-center">
        <h1 className="text-2xl font-bold text-gray-900 dark:text-white">
          Sign in to view your profile
        </h1>
        <p className="text-gray-500 dark:text-neutral-400 mt-2 text-sm">
          Access your personal Time-Warp Timeline and private capsules with Google.
        </p>
        <Link
          href="/login"
          className="mt-6 px-6 py-3 rounded-xl bg-gray-900 dark:bg-white text-white dark:text-gray-900 text-sm font-semibold hover:opacity-90 transition"
        >
          Continue with Google
        </Link>
      </main>
    );
  }

  return (
    <main className="min-h-screen overflow-x-hidden bg-[#F8F9FC] dark:bg-neutral-950 text-[#111827] dark:text-neutral-100 relative px-4 sm:px-6 md:pl-24 pt-20 sm:pt-24 pb-24 transition-colors">
      <Toaster position="top-center" />

      <AnimatePresence>
        {isCreateModalOpen && (
          <CreateCapsuleForm
            onCreate={(created) => setCapsules((prev) => [created, ...prev])}
            onClose={() => setIsCreateModalOpen(false)}
          />
        )}
        {editingCapsuleId && (
          <CreateCapsuleForm
            editCapsuleId={editingCapsuleId}
            onUpdate={(updated) => {
              setCapsules((prev) =>
                prev.map((c) => (c.id === updated.id ? updated : c))
              );
              setSelectedCapsule(updated);
            }}
            onClose={() => setEditingCapsuleId(null)}
          />
        )}
      </AnimatePresence>

      <div className="max-w-3xl mx-auto relative z-10 pb-20">
        {/* Profile Header */}
        <section className="flex flex-col items-center text-center mb-12 px-2">
          <motion.div
            initial={{ scale: 0.9, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            className="w-28 h-28 sm:w-32 sm:h-32 rounded-full bg-gray-100 dark:bg-neutral-900 border-2 border-white dark:border-neutral-800 ring-2 ring-violet-100 dark:ring-violet-900/50 shadow-lg overflow-hidden flex items-center justify-center shrink-0"
          >
            <Avatar
              name={user.name}
              size={128}
              avatarUrl={user.avatarUrl}
              className="w-full h-full"
            />
          </motion.div>

          <h1 className="text-2xl sm:text-4xl font-extrabold mt-6 text-gray-900 dark:text-white tracking-tight break-words max-w-full">
            {user.name}
          </h1>

          <p className="text-sm sm:text-base text-gray-500 dark:text-neutral-400 mt-1.5 break-all">
            {user.email}
          </p>

          {user.tagline && (
            <p className="text-sm sm:text-base text-gray-500 dark:text-neutral-400 italic mt-3 text-center max-w-md font-light leading-relaxed">
              “{user.tagline}”
            </p>
          )}

          <div className="mt-7 flex flex-wrap items-center justify-center gap-3">
            <Link
              href="/profile/edit"
              className="px-5 py-2.5 rounded-xl bg-white dark:bg-neutral-900 hover:bg-[#F7F6FC] dark:hover:bg-neutral-800 text-sm font-semibold border border-[#E9E7F2] dark:border-neutral-700 shadow-sm transition text-[#111827] dark:text-neutral-200"
            >
              Edit Profile
            </Link>

            <button
              type="button"
              onClick={() => setIsCreateModalOpen(true)}
              className="px-5 py-2.5 rounded-xl bg-[#7657E8] hover:bg-[#6546D6] text-sm font-semibold shadow-md shadow-[#7657E8]/20 transition text-white inline-flex items-center gap-2"
            >
              <Rocket size={16} /> New Capsule
            </button>
          </div>
        </section>

        {/* Personal Dashboard Stats */}
        <section className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-6">
          {[
            { label: "Total Capsules", value: stats.total, icon: Archive, color: "text-[#7657E8]" },
            { label: "Locked", value: stats.locked, icon: Lock, color: "text-amber-500" },
            { label: "Unlocked", value: stats.unlocked, icon: Unlock, color: "text-emerald-500" },
            { label: "Total Views", value: formatViews(stats.totalViews), icon: Eye, color: "text-sky-500" },
          ].map((stat) => {
            const Icon = stat.icon;
            return (
              <div
                key={stat.label}
                className="p-4 rounded-[18px] bg-white dark:bg-neutral-900 border border-[#E9E7F2] dark:border-neutral-800 shadow-sm flex flex-col gap-1"
              >
                <Icon className={`w-4 h-4 ${stat.color}`} />
                <span className="text-2xl font-extrabold text-[#111827] dark:text-white">
                  {stat.value}
                </span>
                <span className="text-xs text-[#6B7280] dark:text-neutral-400">
                  {stat.label}
                </span>
              </div>
            );
          })}
        </section>

        {/* Next Capsule Opening Highlight */}
        {stats.nextOpening && (
          <Link
            href={`/capsule/${stats.nextOpening.id}`}
            className="block mb-10 p-5 rounded-2xl bg-gradient-to-r from-violet-600 to-indigo-600 text-white shadow-lg shadow-violet-500/20 hover:opacity-95 transition"
          >
            <div className="flex items-center justify-between gap-4 flex-wrap">
              <div>
                <p className="text-xs uppercase tracking-wider font-semibold text-violet-200">
                  Next Capsule Opening
                </p>
                <h3 className="text-lg font-bold mt-0.5">
                  {stats.nextOpening.title}
                </h3>
              </div>
              <div className="text-right">
                <p className="text-xl font-extrabold tabular-nums">
                  {nextCountdown}
                </p>
                <p className="text-xs text-violet-200">
                  {new Date(stats.nextOpening.unlockAt).toLocaleDateString()}
                </p>
              </div>
            </div>
          </Link>
        )}

        {/* Time-Warp Timeline */}
        <section className="mt-10">
          <h2 className="text-xl font-semibold mb-6 flex items-center gap-3 border-b border-gray-200 dark:border-neutral-800 pb-2">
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
                    className="absolute text-xs font-bold text-gray-700 dark:text-neutral-300"
                  >
                    {item.year}
                  </div>
                ))}
              </div>

              <div className="absolute top-1/2 left-4 right-4 h-[2px] -translate-y-1/2 bg-gray-200 dark:bg-neutral-800" />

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
                      <span className="w-5 h-5 rounded-full bg-violet-600 border-2 border-white dark:border-neutral-950 shadow-md group-hover:scale-125 transition" />
                      <span className="text-[11px] font-medium text-gray-500 dark:text-neutral-400 group-hover:text-violet-600 mt-1 whitespace-nowrap">
                        {label}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
          )}
        </section>

        {/* Memory Wrapped / Mood Insights */}
        {capsules.length > 0 && (
          <div className="mt-8">
            <MoodInsightsCard capsules={capsules} />
          </div>
        )}

        {/* My Capsules List */}
        <section className="mt-10">
          <h2 className="text-xl font-semibold mb-6 flex items-center gap-3 border-b border-gray-200 dark:border-neutral-800 pb-2">
            <Clock size={20} className="text-violet-600" /> My Capsules ({capsules.length})
          </h2>

          {loadingCapsules ? (
            <div className="space-y-4">
              <div className="h-56 rounded-2xl bg-gray-100 dark:bg-neutral-900 animate-pulse" />
            </div>
          ) : capsules.length === 0 ? (
            <p className="text-sm text-gray-400 text-center py-8">
              You haven&apos;t created any capsules yet.
            </p>
          ) : (
            <div className="space-y-6 max-w-[640px] mx-auto">
              {capsules.map((capsule, index) => (
                <CapsuleCard
                  key={capsule.id}
                  capsule={capsule}
                  index={index}
                  onUpdated={(updated) =>
                    setCapsules((prev) =>
                      prev.map((c) => (c.id === updated.id ? updated : c))
                    )
                  }
                  onDeleted={(id) =>
                    setCapsules((prev) => prev.filter((c) => c.id !== id))
                  }
                />
              ))}
            </div>
          )}
        </section>
      </div>

      {/* Capsule Detail Modal */}
      <AnimatePresence>
        {selectedCapsule && (
          <motion.div
            className="fixed inset-0 bg-black/40 backdrop-blur-sm flex items-center justify-center z-50 p-4"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setSelectedCapsule(null)}
          >
            <motion.div
              className="rounded-3xl p-7 max-w-md w-full relative bg-white dark:bg-neutral-900 border border-gray-100 dark:border-neutral-800 shadow-2xl"
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              onClick={(e) => e.stopPropagation()}
            >
              <button
                aria-label="Close modal"
                className="absolute top-4 right-4 text-gray-500 hover:text-gray-900 dark:hover:text-white transition"
                onClick={() => setSelectedCapsule(null)}
              >
                <X size={22} />
              </button>

              <h3 className="text-2xl font-bold mb-2 text-violet-700 dark:text-violet-400 pr-6">
                {selectedCapsule.title}
              </h3>

              <div className="flex items-center gap-3 text-xs text-gray-500 dark:text-neutral-400 mb-4 border-b border-gray-100 dark:border-neutral-800 pb-3">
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
                <div className="bg-amber-50 dark:bg-amber-950/40 p-5 rounded-2xl flex flex-col items-center justify-center text-amber-800 dark:text-amber-200 font-semibold border border-amber-200 dark:border-amber-900 mt-2 text-center">
                  <Lock size={24} className="mb-2" />
                  <p className="text-base">Contents are securely time-locked.</p>
                  <p className="text-xs font-normal mt-1 opacity-80">
                    Check back on{" "}
                    {new Date(selectedCapsule.unlockAt).toLocaleString()}
                  </p>
                </div>
              ) : (
                <div className="mt-2 max-h-72 overflow-y-auto">
                  <p className="text-gray-700 dark:text-neutral-300 text-sm whitespace-pre-wrap leading-relaxed">
                    {selectedCapsule.content}
                  </p>
                </div>
              )}

              <div className="mt-6 pt-4 border-t border-gray-100 dark:border-neutral-800 flex flex-wrap items-center justify-between gap-2">
                <Link
                  href={`/capsule/${selectedCapsule.id}`}
                  className="inline-flex items-center gap-1.5 text-xs font-semibold text-violet-600 dark:text-violet-400 hover:underline"
                >
                  <ExternalLink className="w-4 h-4" /> Full Page
                </Link>

                <div className="flex items-center gap-2">
                  {selectedCapsule.isLocked ? (
                    <button
                      type="button"
                      onClick={() => {
                        const targetId = selectedCapsule.id;
                        setSelectedCapsule(null);
                        setEditingCapsuleId(targetId);
                      }}
                      className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#7657E8] bg-[#F1EDFF] hover:bg-[#E5DDFF] px-3 py-2 rounded-lg transition"
                    >
                      <Pencil className="w-3.5 h-3.5" /> Edit
                    </button>
                  ) : (
                    <button
                      type="button"
                      onClick={() => handleTogglePrivacy(selectedCapsule)}
                      className="inline-flex items-center gap-1.5 text-xs font-semibold text-gray-700 dark:text-neutral-200 bg-gray-100 dark:bg-neutral-800 hover:bg-gray-200 px-3 py-2 rounded-lg transition"
                    >
                      {selectedCapsule.visibility === "private" ? (
                        <>
                          <Globe className="w-3.5 h-3.5" /> Make Public
                        </>
                      ) : (
                        <>
                          <Shield className="w-3.5 h-3.5" /> Archive Private
                        </>
                      )}
                    </button>
                  )}

                  <button
                    type="button"
                    onClick={() => {
                      setDeleteError(null);
                      setDeletingCapsuleId(selectedCapsule.id);
                    }}
                    className="inline-flex items-center gap-1.5 text-xs font-semibold text-red-600 hover:bg-red-50 dark:hover:bg-red-950/40 px-3 py-2 rounded-lg transition"
                  >
                    <Trash2 className="w-4 h-4" /> Delete
                  </button>
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      <ConfirmationModal
        isOpen={Boolean(deletingCapsuleId)}
        loading={isDeleting}
        error={deleteError}
        onCancel={() => setDeletingCapsuleId(null)}
        onConfirm={handleConfirmDeleteCapsule}
      />
    </main>
  );
}
