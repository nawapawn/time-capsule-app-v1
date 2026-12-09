// src/components/CreateCapsuleForm/PrivacyDropdown.tsx
"use client";

import React, { useState, useRef, useEffect } from "react";
import { Lock, Globe, ChevronDown, Check } from "lucide-react";

interface PrivacyDropdownProps {
  isPrivate: boolean;
  onChange: (isPrivate: boolean) => void;
}

const OPTIONS = [
  {
    value: true,
    label: "Private",
    description: "Only visible on your personal profile",
    icon: Lock,
  },
  {
    value: false,
    label: "Public",
    description: "Shared on the Community Feed",
    icon: Globe,
  },
] as const;

export default function PrivacyDropdown({
  isPrivate,
  onChange,
}: PrivacyDropdownProps) {
  const [open, setOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  const selected = isPrivate ? OPTIONS[0] : OPTIONS[1];
  const SelectedIcon = selected.icon;

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (
        containerRef.current &&
        !containerRef.current.contains(e.target as Node)
      ) {
        setOpen(false);
      }
    };
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    document.addEventListener("mousedown", handleClickOutside);
    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, []);

  return (
    <div ref={containerRef} className="relative">
      <div className="flex items-center justify-between gap-4 py-1">
        <div>
          <label className="block text-sm font-semibold text-[#111827]">
            Privacy
          </label>
          <p className="text-xs text-[#6B7280] mt-0.5">
            {selected.description}
          </p>
        </div>

        <button
          type="button"
          onClick={() => setOpen((prev) => !prev)}
          aria-haspopup="listbox"
          aria-expanded={open}
          className="min-w-[144px] h-[38px] px-3 rounded-[10px] bg-[#FFFFFF] border border-[#E9E7F2] hover:border-[#7657E8]/60 flex items-center justify-between gap-2 text-sm font-semibold text-[#111827] transition focus:outline-none focus:ring-2 focus:ring-[#7657E8]/25"
        >
          <span className="inline-flex items-center gap-2">
            <SelectedIcon className="w-4 h-4 text-[#7657E8]" />
            <span>{selected.label}</span>
          </span>
          <ChevronDown
            className={`w-4 h-4 text-[#6B7280] transition-transform ${
              open ? "rotate-180" : ""
            }`}
          />
        </button>
      </div>

      {open && (
        <div
          role="listbox"
          aria-label="Privacy options"
          className="absolute right-0 mt-2 w-full sm:w-80 rounded-2xl bg-[#FFFFFF] border border-[#E9E7F2] shadow-lg p-1.5 z-30 space-y-1"
        >
          {OPTIONS.map((opt) => {
            const Icon = opt.icon;
            const active = opt.value === isPrivate;
            return (
              <button
                key={opt.label}
                type="button"
                role="option"
                aria-selected={active}
                onClick={() => {
                  onChange(opt.value);
                  setOpen(false);
                }}
                className={`w-full text-left px-3 py-2.5 rounded-xl flex items-start justify-between gap-3 transition ${
                  active
                    ? "bg-[#F1EDFF]"
                    : "bg-[#FFFFFF] hover:bg-[#F5F2FF]"
                }`}
              >
                <div className="flex items-start gap-2.5">
                  <Icon
                    className={`w-4 h-4 mt-0.5 shrink-0 ${
                      active ? "text-[#7657E8]" : "text-[#6B7280]"
                    }`}
                  />
                  <div>
                    <p
                      className={`text-sm font-semibold ${
                        active ? "text-[#7657E8]" : "text-[#111827]"
                      }`}
                    >
                      {opt.label}
                    </p>
                    <p className="text-xs text-[#6B7280] mt-0.5">
                      {opt.description}
                    </p>
                  </div>
                </div>

                {active && (
                  <Check className="w-4 h-4 text-[#7657E8] shrink-0 mt-0.5" />
                )}
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}
