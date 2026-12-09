// src/context/CapsuleContext.tsx
"use client";

import React, {
  createContext,
  useState,
  useContext,
  useCallback,
  useEffect,
  ReactNode,
} from "react";
import type { Capsule } from "@/types";

const FEED_CACHE_KEY = "mc_feed_cache";
const SAVED_CACHE_KEY = "mc_saved_cache";

interface CapsuleContextType {
  feedData: Capsule[];
  savedData: Capsule[];
  setFeedData: React.Dispatch<React.SetStateAction<Capsule[]>>;
  setSavedData: React.Dispatch<React.SetStateAction<Capsule[]>>;
  refreshSaved: () => Promise<void>;
  toggleBookmark: (capsule: Capsule) => Promise<void>;
  isBookmarked: (id: string) => boolean;
}

const CapsuleContext = createContext<CapsuleContextType | undefined>(undefined);

export const CapsuleProvider: React.FC<{ children: ReactNode }> = ({
  children,
}) => {
  const [feedData, setFeedData] = useState<Capsule[]>([]);
  const [savedData, setSavedData] = useState<Capsule[]>([]);

  // Hydrate from localStorage on mount so refresh never loses visible data
  useEffect(() => {
    try {
      const cachedFeed = localStorage.getItem(FEED_CACHE_KEY);
      if (cachedFeed) setFeedData(JSON.parse(cachedFeed) as Capsule[]);
      const cachedSaved = localStorage.getItem(SAVED_CACHE_KEY);
      if (cachedSaved) setSavedData(JSON.parse(cachedSaved) as Capsule[]);
    } catch {
      // ignore
    }
  }, []);

  // Persist feedData to localStorage
  useEffect(() => {
    if (feedData.length === 0) return;
    try {
      localStorage.setItem(FEED_CACHE_KEY, JSON.stringify(feedData.slice(0, 30)));
    } catch {
      // ignore quota errors
    }
  }, [feedData]);

  // Persist savedData to localStorage
  useEffect(() => {
    try {
      localStorage.setItem(SAVED_CACHE_KEY, JSON.stringify(savedData));
    } catch {
      // ignore quota errors
    }
  }, [savedData]);

  const refreshSaved = useCallback(async () => {
    try {
      const res = await fetch("/api/bookmarks", { cache: "no-store" });
      if (res.ok) {
        const json = (await res.json()) as { data: Capsule[] };
        setSavedData(json.data || []);
      }
    } catch (err) {
      console.error("Failed to fetch saved capsules:", err);
    }
  }, []);

  const toggleBookmark = useCallback(async (capsule: Capsule) => {
    try {
      const res = await fetch("/api/bookmarks", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ capsuleId: capsule.id }),
      });

      if (res.status === 401) {
        window.location.href = "/login";
        return;
      }

      if (!res.ok) return;
      const { bookmarked } = (await res.json()) as { bookmarked: boolean };

      setFeedData((prev) =>
        prev.map((c) => (c.id === capsule.id ? { ...c, bookmarked } : c))
      );

      setSavedData((prev) => {
        if (bookmarked) {
          if (prev.some((c) => c.id === capsule.id)) return prev;
          return [{ ...capsule, bookmarked: true }, ...prev];
        }
        return prev.filter((c) => c.id !== capsule.id);
      });
    } catch (err) {
      console.error("Failed to toggle bookmark:", err);
    }
  }, []);

  const isBookmarked = useCallback(
    (id: string) => savedData.some((c) => c.id === id),
    [savedData]
  );

  return (
    <CapsuleContext.Provider
      value={{
        feedData,
        savedData,
        setFeedData,
        setSavedData,
        refreshSaved,
        toggleBookmark,
        isBookmarked,
      }}
    >
      {children}
    </CapsuleContext.Provider>
  );
};

export const useCapsule = () => {
  const context = useContext(CapsuleContext);
  if (!context)
    throw new Error("useCapsule must be used within CapsuleProvider");
  return context;
};
