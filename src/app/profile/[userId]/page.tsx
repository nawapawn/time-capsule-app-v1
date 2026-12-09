"use client";

import React, { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import { ArrowLeft, Lock, Unlock, Eye, Archive, Globe } from "lucide-react";
import toast, { Toaster } from "react-hot-toast";
import type { Capsule } from "@/types";
import { useAuth } from "@/context/AuthContext";
import ProfileAvatar from "@/components/ProfileAvatar";
import FeedCapsuleCard from "@/components/Home/FeedCapsuleCard";
import MoodInsightsCard from "@/components/MoodInsightsCard";

interface PublicProfile {
  id: string;
  name: string;
  tagline: string;
  avatarUrl: string;
  createdAt?: string;
}

interface ProfileStats {
  totalCapsules: number;
  lockedCount: number;
  unlockedCount: number;
  totalViews: number;
}

export default function PublicProfilePage() {
  const params = useParams<{ userId: string }>();
  const router = useRouter();
  const { user } = useAuth();
  const userId = params?.userId;

  const [profile, setProfile] = useState<PublicProfile | null>(null);
  const [stats, setStats] = useState<ProfileStats>({
    totalCapsules: 0,
    lockedCount: 0,
    unlockedCount: 0,
    totalViews: 0,
  });
  const [capsules, setCapsules] = useState<Capsule[]>([]);
  const [loading, setLoading] = useState(true);
  const [notFound, setNotFound] = useState(false);

  // If viewing own profile, redirect to /profile
  useEffect(() => {
    if (user && userId && user.id === userId) {
      router.replace("/profile");
    }
  }, [user, userId, router]);

  useEffect(() => {
    if (!userId) return;
    let active = true;
    setLoading(true);
    setNotFound(false);

    fetch(`/api/users/${encodeURIComponent(userId)}`)
      .then(async (res) => {
        if (!res.ok) {
          if (active) setNotFound(true);
          return;
        }
        const data = await res.json();
        if (active) {
          setProfile(data.profile);
          setStats(data.stats);
          setCapsules(data.capsules || []);
        }
      })
      .catch(() => {
        if (active) setNotFound(true);
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [userId]);

  const handleBookmark = async (target: Capsule) => {
    if (!user) {
      router.push("/login");
      return;
    }
    const nextVal = !target.bookmarked;
    setCapsules((prev) =>
      prev.map((c) => (c.id === target.id ? { ...c, bookmarked: nextVal } : c))
    );
    try {
      const res = await fetch("/api/bookmarks", {
        method: nextVal ? "POST" : "DELETE",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ capsuleId: target.id }),
      });
      if (!res.ok) throw new Error();
      toast.success(nextVal ? "Saved to bookmarks" : "Removed from bookmarks");
    } catch {
      setCapsules((prev) =>
        prev.map((c) => (c.id === target.id ? { ...c, bookmarked: !nextVal } : c))
      );
      toast.error("Failed to update bookmark");
    }
  };

  if (loading) {
    return (
      <main className="min-h-screen bg-[#F8F9FC] dark:bg-neutral-950 pt-24 md:pl-24 px-4 pb-24">
        <div className="max-w-3xl mx-auto flex flex-col items-center space-y-5">
          <div className="w-28 h-28 rounded-full bg-gray-200 dark:bg-neutral-800 animate-pulse" />
          <div className="h-7 w-48 rounded-lg bg-gray-200 dark:bg-neutral-800 animate-pulse" />
          <div className="h-4 w-64 rounded bg-gray-200 dark:bg-neutral-800 animate-pulse" />
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 w-full max-w-2xl pt-4">
            {[1, 2, 3, 4].map((n) => (
              <div
                key={n}
                className="h-24 rounded-2xl bg-white dark:bg-neutral-900 border border-[#E9E7F2] dark:border-neutral-800 animate-pulse"
              />
            ))}
          </div>
        </div>
      </main>
    );
  }

  if (notFound || !profile) {
    return (
      <main className="min-h-screen bg-[#F8F9FC] dark:bg-neutral-950 pt-28 md:pl-24 px-4 flex flex-col items-center text-center">
        <h1 className="text-2xl font-bold text-[#111827] dark:text-white">
          User not found
        </h1>
        <p className="text-sm text-[#6B7280] dark:text-neutral-400 mt-1">
          This profile may not exist or has been removed.
        </p>
        <Link
          href="/feed"
          className="mt-6 inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#7657E8] text-white text-sm font-semibold hover:bg-[#6546D6] transition"
        >
          <ArrowLeft className="w-4 h-4" /> Back to Feed
        </Link>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-[#F8F9FC] dark:bg-neutral-950 pt-20 md:pl-24 px-4 pb-28">
      <Toaster position="top-center" />
      <div className="max-w-3xl mx-auto space-y-8">
        <div>
          <button
            type="button"
            onClick={() => router.back()}
            className="inline-flex items-center gap-1.5 text-sm font-medium text-[#6B7280] hover:text-[#111827] dark:text-neutral-400 dark:hover:text-white transition cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4" /> Back
          </button>
        </div>

        {/* Profile Header */}
        <section className="flex flex-col items-center text-center">
          <div className="p-1 rounded-full ring-4 ring-[#F1EDFF] dark:ring-violet-950/60 shadow-md bg-white dark:bg-neutral-900">
            <ProfileAvatar src={profile.avatarUrl} size={112} />
          </div>

          <h1 className="mt-5 text-2xl sm:text-3xl font-extrabold text-[#111827] dark:text-white tracking-tight">
            {profile.name}
          </h1>

          {profile.tagline && (
            <p className="mt-2 text-sm text-[#6B7280] dark:text-neutral-400 italic max-w-md">
              &ldquo;{profile.tagline}&rdquo;
            </p>
          )}

          {/* 4-Stat Grid */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 w-full max-w-2xl mt-7">
            <div className="rounded-2xl bg-white dark:bg-neutral-900 border border-[#E9E7F2] dark:border-neutral-800 p-4 text-left shadow-xs">
              <Archive className="w-4 h-4 text-[#7657E8] mb-2" />
              <p className="text-2xl font-extrabold text-[#111827] dark:text-white tabular-nums">
                {stats.totalCapsules}
              </p>
              <p className="text-xs text-[#6B7280] dark:text-neutral-400">
                Public Capsules
              </p>
            </div>

            <div className="rounded-2xl bg-white dark:bg-neutral-900 border border-[#E9E7F2] dark:border-neutral-800 p-4 text-left shadow-xs">
              <Lock className="w-4 h-4 text-amber-500 mb-2" />
              <p className="text-2xl font-extrabold text-[#111827] dark:text-white tabular-nums">
                {stats.lockedCount}
              </p>
              <p className="text-xs text-[#6B7280] dark:text-neutral-400">Locked</p>
            </div>

            <div className="rounded-2xl bg-white dark:bg-neutral-900 border border-[#E9E7F2] dark:border-neutral-800 p-4 text-left shadow-xs">
              <Unlock className="w-4 h-4 text-emerald-500 mb-2" />
              <p className="text-2xl font-extrabold text-[#111827] dark:text-white tabular-nums">
                {stats.unlockedCount}
              </p>
              <p className="text-xs text-[#6B7280] dark:text-neutral-400">Unlocked</p>
            </div>

            <div className="rounded-2xl bg-white dark:bg-neutral-900 border border-[#E9E7F2] dark:border-neutral-800 p-4 text-left shadow-xs">
              <Eye className="w-4 h-4 text-sky-500 mb-2" />
              <p className="text-2xl font-extrabold text-[#111827] dark:text-white tabular-nums">
                {stats.totalViews.toLocaleString()}
              </p>
              <p className="text-xs text-[#6B7280] dark:text-neutral-400">Total Views</p>
            </div>
          </div>
        </section>

        {/* Memory Wrapped / Mood Insights */}
        <MoodInsightsCard capsules={capsules} />

        {/* Public Capsules */}
        <section className="space-y-4">
          <div className="flex items-center gap-2 border-b border-[#E9E7F2] dark:border-neutral-800 pb-3">
            <Globe className="w-4 h-4 text-[#7657E8]" />
            <h2 className="text-base sm:text-lg font-bold text-[#111827] dark:text-white">
              Public Capsules ({capsules.length})
            </h2>
          </div>

          {capsules.length === 0 ? (
            <div className="rounded-2xl bg-white dark:bg-neutral-900 border border-[#E9E7F2] dark:border-neutral-800 p-10 text-center">
              <p className="text-sm text-[#6B7280] dark:text-neutral-400">
                {profile.name} hasn&apos;t shared any public capsules yet.
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-6 max-w-[640px] mx-auto">
              {capsules.map((c) => (
                <FeedCapsuleCard
                  key={c.id}
                  capsule={c}
                  onBookmark={handleBookmark}
                />
              ))}
            </div>
          )}
        </section>
      </div>
    </main>
  );
}
