// src/app/home/page.tsx
"use client";

import React, { useState, useEffect, useRef, useCallback } from "react";
import FeedCapsuleCard from "@/components/Home/FeedCapsuleCard";
import PopularMemories from "@/components/Home/PopularMemories";
import ShareButton from "@/components/Home/ShareButton";
import CreateCapsuleForm from "@/components/CreateCapsuleForm";
import CapsuleFilterBar from "@/components/CapsuleFilterBar";
import { useCapsule } from "@/context/CapsuleContext";
import { useAuth } from "@/context/AuthContext";
import type { Capsule } from "@/types";
import { Rocket } from "lucide-react";
import { Toaster } from "react-hot-toast";

export default function HomePage() {
  const { user } = useAuth();
  const { feedData, setFeedData, toggleBookmark } = useCapsule();

  const [popularCapsules, setPopularCapsules] = useState<Capsule[]>([]);
  const [loadingPopular, setLoadingPopular] = useState(true);
  const [shareCapsuleId, setShareCapsuleId] = useState<string | null>(null);

  // Hydrate Popular Memories instantly from localStorage
  useEffect(() => {
    try {
      const cached = localStorage.getItem("mc_popular_cache");
      if (cached) {
        setPopularCapsules(JSON.parse(cached) as Capsule[]);
        setLoadingPopular(false);
      }
    } catch {
      // ignore
    }
  }, []);
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [hasMore, setHasMore] = useState(true);

  const [selectedMood, setSelectedMood] = useState("all");
  const [status, setStatus] = useState<"all" | "locked" | "unlocked">("all");
  const [sort, setSort] = useState<"latest" | "popular">("latest");

  const loadMoreRef = useRef<HTMLDivElement>(null);

  const buildQuery = useCallback(
    (pageNum: number) => {
      const params = new URLSearchParams({
        page: String(pageNum),
        limit: "10",
        sort,
        status,
      });
      if (selectedMood !== "all") params.set("mood", selectedMood);
      return params.toString();
    },
    [selectedMood, status, sort]
  );

  const loadInitialData = useCallback(async () => {
    setLoading(true);
    try {
      const [feedRes, popularRes] = await Promise.all([
        fetch(`/api/capsules?${buildQuery(1)}`, { cache: "no-store" }),
        fetch("/api/capsules?page=1&limit=8&sort=popular", { cache: "no-store" }),
      ]);

      if (feedRes.ok) {
        const feedJson = (await feedRes.json()) as {
          data: Capsule[];
          hasMore: boolean;
        };
        setFeedData(feedJson.data || []);
        setHasMore(Boolean(feedJson.hasMore));
        setPage(2);
      }

      if (popularRes.ok) {
        const popJson = (await popularRes.json()) as { data: Capsule[] };
        const popList = popJson.data || [];
        setPopularCapsules(popList);
        try {
          localStorage.setItem("mc_popular_cache", JSON.stringify(popList));
        } catch {
          // ignore
        }
      }
    } catch (err) {
      console.error("Failed to load feed:", err);
    } finally {
      setLoading(false);
      setLoadingPopular(false);
    }
  }, [buildQuery, setFeedData]);

  useEffect(() => {
    loadInitialData();
  }, [loadInitialData]);

  const loadMore = useCallback(async () => {
    if (loading || !hasMore) return;
    setLoading(true);
    try {
      const res = await fetch(`/api/capsules?${buildQuery(page)}`, {
        cache: "no-store",
      });
      if (res.ok) {
        const json = (await res.json()) as { data: Capsule[]; hasMore: boolean };
        setFeedData((prev) => [...prev, ...(json.data || [])]);
        setPage((prev) => prev + 1);
        setHasMore(Boolean(json.hasMore));
      }
    } catch (err) {
      console.error("Failed to load more capsules:", err);
    } finally {
      setLoading(false);
    }
  }, [loading, hasMore, page, buildQuery, setFeedData]);

  useEffect(() => {
    const el = loadMoreRef.current;
    if (!el || !hasMore) return;
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0].isIntersecting) loadMore();
      },
      { rootMargin: "400px 0px" }
    );
    observer.observe(el);
    return () => observer.unobserve(el);
  }, [hasMore, loadMore]);

  const handleBookmark = async (capsule: Capsule) => {
    await toggleBookmark(capsule);
    setPopularCapsules((prev) =>
      prev.map((c) =>
        c.id === capsule.id ? { ...c, bookmarked: !c.bookmarked } : c
      )
    );
  };

  return (
    <div className="min-h-screen overflow-x-hidden bg-[#F8F9FC] dark:bg-neutral-950 flex flex-col pt-16 md:pl-20 px-4 pb-24 relative transition-colors">
      <Toaster position="top-center" />

      {showCreateModal && (
        <CreateCapsuleForm
          onClose={() => setShowCreateModal(false)}
          onCreate={(created) => {
            if (created.visibility === "public") {
              setPopularCapsules((prev) => [created, ...prev].slice(0, 8));
            }
          }}
        />
      )}

      {/* Popular Memories (with instant cache + Skeleton Loader) */}
      <div className="w-full flex justify-center mt-4">
        <div className="w-full max-w-5xl">
          {loadingPopular && popularCapsules.length === 0 ? (
            <div className="space-y-3">
              <div className="h-7 w-48 rounded-lg bg-gray-200/80 dark:bg-neutral-800 animate-pulse" />
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                {[1, 2, 3, 4].map((n) => (
                  <div
                    key={n}
                    className="rounded-[18px] bg-white dark:bg-neutral-900 border border-[#E9E7F2] dark:border-neutral-800 overflow-hidden p-3 space-y-2.5"
                  >
                    <div className="w-full aspect-[4/3] rounded-xl bg-gray-100 dark:bg-neutral-800 animate-pulse" />
                    <div className="h-4 w-3/4 rounded bg-gray-100 dark:bg-neutral-800 animate-pulse" />
                    <div className="h-3 w-1/2 rounded bg-gray-100 dark:bg-neutral-800 animate-pulse" />
                  </div>
                ))}
              </div>
            </div>
          ) : popularCapsules.length > 0 ? (
            <PopularMemories
              popularCapsules={popularCapsules}
              onBookmark={handleBookmark}
              onShare={(c) => setShareCapsuleId(c.id)}
            />
          ) : null}
        </div>
      </div>

      {/* Filter Bar */}
      <div className="w-full flex justify-center mt-6">
        <div className="w-full max-w-[640px]">
          <CapsuleFilterBar
            selectedMood={selectedMood}
            onMoodChange={setSelectedMood}
            status={status}
            onStatusChange={setStatus}
            sort={sort}
            onSortChange={setSort}
          />
        </div>
      </div>

      {/* Community Feed */}
      <section className="w-full mt-6 flex justify-center">
        <div className="grid grid-cols-1 gap-6 w-full max-w-[640px]">
          {loading && feedData.length === 0 && (
            <>
              {[1, 2, 3].map((n) => (
                <div
                  key={n}
                  className="h-72 w-full rounded-2xl bg-gray-100 dark:bg-neutral-900 animate-pulse"
                />
              ))}
            </>
          )}

          {!loading && feedData.length === 0 && (
            <div className="text-center py-20 px-6 bg-gray-50 dark:bg-neutral-900 rounded-3xl border border-gray-100 dark:border-neutral-800">
              <Rocket className="w-12 h-12 text-violet-500 mx-auto mb-4" />
              <h2 className="text-xl font-bold text-gray-900 dark:text-white">
                No matching capsules yet
              </h2>
              <p className="text-gray-500 dark:text-neutral-400 text-sm mt-2 max-w-md mx-auto">
                Try adjusting your filters or seal a new public memory capsule to
                share with the community.
              </p>
              <button
                type="button"
                onClick={() => {
                  if (!user) window.location.href = "/login";
                  else setShowCreateModal(true);
                }}
                className="mt-6 px-5 py-2.5 rounded-xl bg-gray-900 dark:bg-white text-white dark:text-gray-900 text-sm font-semibold hover:opacity-90 transition"
              >
                Create Capsule
              </button>
            </div>
          )}

          {feedData.map((c) => (
            <FeedCapsuleCard
              key={c.id}
              capsule={c}
              onBookmark={handleBookmark}
              onShare={(cap) => setShareCapsuleId(cap.id)}
              size="large"
            />
          ))}

          {hasMore && feedData.length > 0 && (
            <div ref={loadMoreRef} className="text-center py-6">
              <span className="text-sm text-gray-400">
                {loading ? "Loading more capsules..." : "Scroll down to load more"}
              </span>
            </div>
          )}

          {!hasMore && feedData.length > 0 && (
            <div className="text-center py-6 text-sm text-gray-400">
              You have reached the end of the community feed.
            </div>
          )}
        </div>
      </section>

      {shareCapsuleId && (
        <ShareButton
          capsuleId={shareCapsuleId}
          onDone={() => setShareCapsuleId(null)}
        />
      )}
    </div>
  );
}
