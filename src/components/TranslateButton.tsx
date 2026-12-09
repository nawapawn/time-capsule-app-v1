// src/components/TranslateButton.tsx
"use client";

import React, { useState } from "react";
import { Languages, Loader2 } from "lucide-react";

interface TranslateButtonProps {
  text: string;
  compact?: boolean;
}

const translationCache = new Map<string, string>();

export default function TranslateButton({
  text,
  compact = false,
}: TranslateButtonProps) {
  const [translated, setTranslated] = useState<string | null>(null);
  const [showTranslated, setShowTranslated] = useState(false);
  const [loading, setLoading] = useState(false);

  if (!text || !text.trim()) return null;

  const handleToggle = async (e: React.MouseEvent) => {
    e.stopPropagation();
    if (translated) {
      setShowTranslated((prev) => !prev);
      return;
    }

    const cached = translationCache.get(text);
    if (cached) {
      setTranslated(cached);
      setShowTranslated(true);
      return;
    }

    setLoading(true);
    try {
      const res = await fetch("/api/translate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ text }),
      });
      if (res.ok) {
        const data = (await res.json()) as { translated?: string };
        if (data.translated) {
          translationCache.set(text, data.translated);
          setTranslated(data.translated);
          setShowTranslated(true);
        }
      }
    } catch {
      // ignore
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className={compact ? "mt-1" : "mt-1.5"}>
      {showTranslated && translated && (
        <div
          className={`mb-1.5 rounded-xl bg-[#F8F6FF] dark:bg-violet-950/40 border border-[#E9E7F2] dark:border-violet-900/50 text-[#111827] dark:text-neutral-200 whitespace-pre-wrap leading-relaxed ${
            compact ? "px-2.5 py-1.5 text-xs" : "px-3 py-2 text-sm"
          }`}
        >
          {translated}
        </div>
      )}

      <button
        type="button"
        onClick={handleToggle}
        disabled={loading}
        className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#6B7280] hover:text-[#7657E8] dark:text-neutral-400 dark:hover:text-violet-300 transition disabled:opacity-60"
      >
        {loading ? (
          <Loader2 className="w-3 h-3 animate-spin" />
        ) : (
          <Languages className="w-3 h-3" />
        )}
        <span>
          {loading
            ? "Translating..."
            : showTranslated
            ? "See original"
            : "See translation"}
        </span>
      </button>
    </div>
  );
}
