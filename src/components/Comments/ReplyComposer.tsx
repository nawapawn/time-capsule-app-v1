"use client";

import React, { useEffect, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { X, Send } from "lucide-react";
import { IOS_EASE } from "@/lib/motion";

export interface ReplyTarget {
  commentId: string;
  rootParentId: string;
  authorName: string;
}

interface ReplyComposerProps {
  value: string;
  onChange: (val: string) => void;
  onSubmit: (e: React.FormEvent) => void;
  submitting: boolean;
  replyTarget: ReplyTarget | null;
  onCancelReply: () => void;
  placeholder?: string;
}

export default function ReplyComposer({
  value,
  onChange,
  onSubmit,
  submitting,
  replyTarget,
  onCancelReply,
  placeholder = "Add a comment...",
}: ReplyComposerProps) {
  const inputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    if (replyTarget) {
      inputRef.current?.focus();
    }
  }, [replyTarget]);

  return (
    <div className="space-y-1.5">
      <AnimatePresence>
        {replyTarget && (
          <motion.div
            initial={{ opacity: 0, y: 4 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 4 }}
            transition={{ duration: 0.2, ease: IOS_EASE }}
            className="flex items-center justify-between px-3 py-1.5 rounded-xl bg-[#F1EDFF] dark:bg-violet-950/50 border border-[#E9E7F2] dark:border-violet-900/50 text-xs"
          >
            <span className="text-[#4B5563] dark:text-neutral-300 truncate">
              Replying to{" "}
              <strong className="text-[#7657E8] dark:text-violet-300 font-semibold">
                @{replyTarget.authorName}
              </strong>
            </span>
            <button
              type="button"
              onClick={onCancelReply}
              aria-label="Cancel reply"
              className="p-0.5 rounded-full text-[#8A8A94] hover:text-[#111827] dark:hover:text-white transition-colors cursor-pointer"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </motion.div>
        )}
      </AnimatePresence>

      <form onSubmit={onSubmit} className="flex items-center gap-2">
        <input
          ref={inputRef}
          type="text"
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder={
            replyTarget ? `Reply to @${replyTarget.authorName}...` : placeholder
          }
          className="flex-1 px-3.5 py-2 rounded-full bg-[#F8F9FC] dark:bg-neutral-900 border border-[#E9E7F2] dark:border-neutral-800 text-[13px] text-[#111827] dark:text-neutral-100 placeholder:text-[#8A8A94] focus:outline-none focus:border-[#7657E8] transition-colors"
        />
        <button
          type="submit"
          disabled={submitting || !value.trim()}
          aria-label="Post comment"
          className="px-3.5 py-2 rounded-full bg-[#7657E8] hover:bg-[#6546D6] disabled:opacity-40 text-white text-xs font-semibold inline-flex items-center gap-1 transition-colors cursor-pointer"
        >
          <Send className="w-3.5 h-3.5" />
          <span className="hidden sm:inline">Post</span>
        </button>
      </form>
    </div>
  );
}
