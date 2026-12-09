"use client";

import React, { useState, useRef, useEffect } from "react";
import { MoreHorizontal, Trash2 } from "lucide-react";

interface CommentMoreMenuProps {
  canDelete: boolean;
  onDelete: () => void;
}

export default function CommentMoreMenu({
  canDelete,
  onDelete,
}: CommentMoreMenuProps) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (!open) return;
    const handleOutside = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    document.addEventListener("mousedown", handleOutside);
    return () => document.removeEventListener("mousedown", handleOutside);
  }, [open]);

  if (!canDelete) return null;

  return (
    <div ref={ref} className="relative inline-flex items-center">
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        aria-label="Comment options"
        className="p-0.5 rounded-full text-[#8A8A94] hover:text-[#111827] dark:hover:text-white transition-colors opacity-80 sm:opacity-0 sm:group-hover/comment:opacity-100 focus:opacity-100 cursor-pointer"
      >
        <MoreHorizontal className="w-3.5 h-3.5" />
      </button>

      {open && (
        <div className="absolute left-0 top-5 z-30 min-w-[116px] rounded-xl bg-white dark:bg-neutral-900 border border-[#E9E7F2] dark:border-neutral-800 shadow-lg py-1">
          <button
            type="button"
            onClick={() => {
              setOpen(false);
              onDelete();
            }}
            className="w-full flex items-center gap-2 px-3 py-1.5 text-xs font-medium text-rose-600 dark:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/30 transition-colors cursor-pointer"
          >
            <Trash2 className="w-3.5 h-3.5" />
            Delete
          </button>
        </div>
      )}
    </div>
  );
}
