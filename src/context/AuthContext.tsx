// src/context/AuthContext.tsx
"use client";

import React, { createContext, useContext, useEffect, useState, useCallback } from "react";
import type { UserProfile } from "@/types";

const USER_CACHE_KEY = "mc_user_cache";

interface AuthContextValue {
  user: UserProfile | null;
  loading: boolean;
  refreshUser: () => Promise<void>;
  logout: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<UserProfile | null>(null);
  const [loading, setLoading] = useState(true);

  // Hydrate immediately from localStorage so refresh never flashes empty
  useEffect(() => {
    try {
      const cached = localStorage.getItem(USER_CACHE_KEY);
      if (cached) {
        setUser(JSON.parse(cached) as UserProfile);
      }
    } catch {
      // ignore storage errors
    }
  }, []);

  const refreshUser = useCallback(async () => {
    try {
      const res = await fetch("/api/auth/me", { cache: "no-store" });
      if (res.ok) {
        const data = (await res.json()) as { user: UserProfile | null };
        const nextUser = data.user ?? null;
        setUser(nextUser);
        try {
          if (nextUser) {
            localStorage.setItem(USER_CACHE_KEY, JSON.stringify(nextUser));
          } else {
            localStorage.removeItem(USER_CACHE_KEY);
          }
        } catch {
          // ignore
        }
      }
    } catch {
      // Keep cached user if offline/transient error
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    refreshUser();
  }, [refreshUser]);

  const logout = useCallback(async () => {
    await fetch("/api/auth/logout", { method: "POST" });
    setUser(null);
    try {
      localStorage.removeItem(USER_CACHE_KEY);
      localStorage.removeItem("mc_my_capsules_cache");
      localStorage.removeItem("mc_saved_cache");
    } catch {
      // ignore
    }
    window.location.href = "/login";
  }, []);

  return (
    <AuthContext.Provider value={{ user, loading, refreshUser, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error("useAuth must be used within AuthProvider");
  }
  return ctx;
}
