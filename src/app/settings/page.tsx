// src/app/settings/page.tsx
"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import {
  Sun,
  Moon,
  Lock,
  Globe,
  Image as ImgIcon,
  User,
  Trash2,
  LogOut,
  Check,
  Settings as SettingsIcon,
  ChevronRight,
  Volume2,
  VolumeX,
} from "lucide-react";
import toast, { Toaster } from "react-hot-toast";
import { useAuth } from "@/context/AuthContext";
import { useTheme } from "@/context/ThemeContext";
import ProfileAvatar from "@/components/ProfileAvatar";
import type { ImageSizeOption } from "@/types";
import {
  isUnlockSoundEnabled,
  setUnlockSoundEnabled,
  playUnlockChime,
} from "@/utils/unlockSound";

const SETTINGS_STORAGE_KEY = "mc_settings";

interface AppSettings {
  defaultPrivate: boolean;
  defaultImageSize: ImageSizeOption;
}

const DEFAULT_SETTINGS: AppSettings = {
  defaultPrivate: true,
  defaultImageSize: "1:1",
};

const RATIOS: ImageSizeOption[] = ["1:1", "4:5", "3:4", "1.91:1", "9:16"];

export default function SettingsPage() {
  const { user, logout } = useAuth();
  const { theme, toggleTheme } = useTheme();
  const [settings, setSettings] = useState<AppSettings>(DEFAULT_SETTINGS);
  const [soundEnabled, setSoundEnabled] = useState<boolean>(true);

  useEffect(() => {
    setSoundEnabled(isUnlockSoundEnabled());
    try {
      const raw = localStorage.getItem(SETTINGS_STORAGE_KEY);
      if (raw) {
        setSettings({ ...DEFAULT_SETTINGS, ...(JSON.parse(raw) as Partial<AppSettings>) });
      }
    } catch {
      // ignore
    }
  }, []);

  const updateSettings = (patch: Partial<AppSettings>) => {
    setSettings((prev) => {
      const next = { ...prev, ...patch };
      try {
        localStorage.setItem(SETTINGS_STORAGE_KEY, JSON.stringify(next));
      } catch {
        // ignore
      }
      toast.success("Settings saved");
      return next;
    });
  };

  const handleClearCache = () => {
    try {
      localStorage.removeItem("mc_feed_cache");
      localStorage.removeItem("mc_saved_cache");
      localStorage.removeItem("mc_my_capsules_cache");
      localStorage.removeItem("mc_capsule_draft");
      toast.success("Local cache cleared!");
    } catch {
      toast.error("Failed to clear cache");
    }
  };

  return (
    <main className="min-h-screen overflow-x-hidden bg-[#F8F9FC] dark:bg-neutral-950 text-[#111827] dark:text-neutral-100 pt-20 md:pl-24 px-4 pb-24 transition-colors">
      <Toaster position="top-center" />

      <div className="max-w-2xl mx-auto space-y-6">
        {/* Header */}
        <div className="flex items-center gap-3">
          <div className="w-11 h-11 rounded-2xl bg-[#F1EDFF] dark:bg-violet-950/60 text-[#7657E8] flex items-center justify-center">
            <SettingsIcon className="w-5 h-5" />
          </div>
          <div>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-[#111827] dark:text-white">
              Settings
            </h1>
            <p className="text-xs sm:text-sm text-[#6B7280] dark:text-neutral-400">
              Customize your Memory Capsule experience
            </p>
          </div>
        </div>

        {/* 1. Appearance */}
        <section className="bg-white dark:bg-neutral-900 rounded-[18px] border border-[#E9E7F2] dark:border-neutral-800 shadow-sm p-5 space-y-4">
          <h2 className="text-sm font-bold uppercase tracking-wider text-[#6B7280] dark:text-neutral-400">
            Appearance
          </h2>

          <div className="flex items-center justify-between gap-4">
            <div>
              <p className="text-sm font-semibold text-[#111827] dark:text-white">
                Theme Mode
              </p>
              <p className="text-xs text-[#6B7280] dark:text-neutral-400 mt-0.5">
                Switch between Clean Light UI and Dark Mode
              </p>
            </div>

            <button
              type="button"
              onClick={toggleTheme}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-xl border border-[#E9E7F2] dark:border-neutral-700 bg-[#F7F6FC] dark:bg-neutral-800 text-sm font-semibold text-[#111827] dark:text-white hover:border-[#7657E8] transition"
            >
              {theme === "dark" ? (
                <>
                  <Sun className="w-4 h-4 text-amber-400" /> Light Mode
                </>
              ) : (
                <>
                  <Moon className="w-4 h-4 text-[#7657E8]" /> Dark Mode
                </>
              )}
            </button>
          </div>
        </section>

        {/* 2. Capsule Defaults */}
        <section className="bg-white dark:bg-neutral-900 rounded-[18px] border border-[#E9E7F2] dark:border-neutral-800 shadow-sm p-5 space-y-5">
          <h2 className="text-sm font-bold uppercase tracking-wider text-[#6B7280] dark:text-neutral-400">
            Capsule Defaults
          </h2>

          {/* Default Privacy */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <p className="text-sm font-semibold text-[#111827] dark:text-white">
                Default Privacy
              </p>
              <p className="text-xs text-[#6B7280] dark:text-neutral-400 mt-0.5">
                Pre-selected visibility when creating a new capsule
              </p>
            </div>

            <div className="inline-flex p-1 rounded-xl bg-[#F7F6FC] dark:bg-neutral-800 border border-[#E9E7F2] dark:border-neutral-700 self-start">
              <button
                type="button"
                onClick={() => updateSettings({ defaultPrivate: true })}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition ${
                  settings.defaultPrivate
                    ? "bg-[#7657E8] text-white shadow-sm"
                    : "text-[#6B7280] dark:text-neutral-300"
                }`}
              >
                <Lock className="w-3.5 h-3.5" /> Private
              </button>
              <button
                type="button"
                onClick={() => updateSettings({ defaultPrivate: false })}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition ${
                  !settings.defaultPrivate
                    ? "bg-[#7657E8] text-white shadow-sm"
                    : "text-[#6B7280] dark:text-neutral-300"
                }`}
              >
                <Globe className="w-3.5 h-3.5" /> Public
              </button>
            </div>
          </div>

          {/* Default Photo Aspect Ratio */}
          <div className="pt-4 border-t border-[#F3F2F8] dark:border-neutral-800 space-y-2.5">
            <div className="flex items-center gap-2">
              <ImgIcon className="w-4 h-4 text-[#7657E8]" />
              <p className="text-sm font-semibold text-[#111827] dark:text-white">
                Default Photo Ratio
              </p>
            </div>
            <div className="flex flex-wrap gap-2">
              {RATIOS.map((ratio) => {
                const active = settings.defaultImageSize === ratio;
                return (
                  <button
                    key={ratio}
                    type="button"
                    onClick={() => updateSettings({ defaultImageSize: ratio })}
                    className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-semibold border transition ${
                      active
                        ? "border-[#7657E8] bg-[#F1EDFF] text-[#7657E8]"
                        : "border-[#E9E7F2] dark:border-neutral-700 bg-white dark:bg-neutral-800 text-[#111827] dark:text-neutral-200 hover:border-[#7657E8]/50"
                    }`}
                  >
                    {active && <Check className="w-3.5 h-3.5" />}
                    {ratio}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Unlock Sound Effects */}
          <div className="pt-4 border-t border-[#F3F2F8] dark:border-neutral-800 flex items-center justify-between gap-4">
            <div className="flex items-center gap-2.5 min-w-0">
              {soundEnabled ? (
                <Volume2 className="w-4 h-4 text-[#7657E8] shrink-0" />
              ) : (
                <VolumeX className="w-4 h-4 text-[#6B7280] shrink-0" />
              )}
              <div>
                <p className="text-sm font-semibold text-[#111827] dark:text-white">
                  Unlock Sound Effects
                </p>
                <p className="text-xs text-[#6B7280] dark:text-neutral-400">
                  Play a soft chime when unsealing a memory capsule
                </p>
              </div>
            </div>
            <div className="flex items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={() => playUnlockChime(true)}
                className="px-2.5 py-1.5 rounded-lg text-xs font-semibold text-[#7657E8] bg-[#F1EDFF] dark:bg-violet-950/60 dark:text-violet-300 hover:opacity-90 transition cursor-pointer"
              >
                Test
              </button>
              <button
                type="button"
                role="switch"
                aria-checked={soundEnabled}
                onClick={() => {
                  const next = !soundEnabled;
                  setSoundEnabled(next);
                  setUnlockSoundEnabled(next);
                  if (next) playUnlockChime(true);
                  toast.success(next ? "Unlock sound enabled" : "Unlock sound muted");
                }}
                className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors cursor-pointer ${
                  soundEnabled ? "bg-[#7657E8]" : "bg-gray-300 dark:bg-neutral-700"
                }`}
              >
                <span
                  className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
                    soundEnabled ? "translate-x-6" : "translate-x-1"
                  }`}
                />
              </button>
            </div>
          </div>
        </section>

        {/* 3. Account & Local Data */}
        <section className="bg-white dark:bg-neutral-900 rounded-[18px] border border-[#E9E7F2] dark:border-neutral-800 shadow-sm p-5 space-y-4">
          <h2 className="text-sm font-bold uppercase tracking-wider text-[#6B7280] dark:text-neutral-400">
            Account &amp; Storage
          </h2>

          {user ? (
            <div className="flex items-center justify-between gap-3 p-3.5 rounded-2xl bg-[#F8F9FC] dark:bg-neutral-800/60 border border-[#E9E7F2] dark:border-neutral-800">
              <div className="flex items-center gap-3 min-w-0">
                <ProfileAvatar src={user.avatarUrl} alt={user.name} size={42} />
                <div className="min-w-0">
                  <p className="text-sm font-bold text-[#111827] dark:text-white truncate">
                    {user.name}
                  </p>
                  <p className="text-xs text-[#6B7280] dark:text-neutral-400 truncate">
                    {user.email}
                  </p>
                </div>
              </div>
              <Link
                href="/profile/edit"
                className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl bg-white dark:bg-neutral-900 border border-[#E9E7F2] dark:border-neutral-700 text-xs font-semibold text-[#7657E8] hover:bg-[#F1EDFF] transition shrink-0"
              >
                Edit <ChevronRight className="w-3.5 h-3.5" />
              </Link>
            </div>
          ) : (
            <Link
              href="/login"
              className="flex items-center justify-between p-3.5 rounded-2xl bg-[#F1EDFF] text-[#7657E8] text-sm font-semibold"
            >
              <span className="inline-flex items-center gap-2">
                <User className="w-4 h-4" /> Sign in with Google
              </span>
              <ChevronRight className="w-4 h-4" />
            </Link>
          )}

          {/* Clear Local Cache */}
          <div className="flex items-center justify-between gap-4 pt-2">
            <div>
              <p className="text-sm font-semibold text-[#111827] dark:text-white">
                Local Cache &amp; Drafts
              </p>
              <p className="text-xs text-[#6B7280] dark:text-neutral-400 mt-0.5">
                Clear cached feed data and saved drafts on this device
              </p>
            </div>

            <button
              type="button"
              onClick={handleClearCache}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-[#E9E7F2] dark:border-neutral-700 text-xs font-semibold text-[#111827] dark:text-neutral-200 hover:bg-[#F7F6FC] dark:hover:bg-neutral-800 transition shrink-0"
            >
              <Trash2 className="w-3.5 h-3.5 text-[#7657E8]" /> Clear Cache
            </button>
          </div>

          {user && (
            <div className="pt-3 border-t border-[#F3F2F8] dark:border-neutral-800">
              <button
                type="button"
                onClick={logout}
                className="w-full inline-flex items-center justify-center gap-2 py-2.5 rounded-xl bg-rose-50 dark:bg-rose-950/30 text-rose-600 hover:bg-rose-100 text-sm font-semibold transition"
              >
                <LogOut className="w-4 h-4" /> Log Out
              </button>
            </div>
          )}
        </section>
      </div>
    </main>
  );
}
