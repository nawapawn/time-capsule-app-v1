// src/components/SwipeableCommentItem.tsx
"use client";

import React from "react";
import { motion } from "framer-motion";
import { Reply } from "lucide-react";
import type { CapsuleComment } from "@/types";
import ProfileAvatar from "./ProfileAvatar";
import TranslateButton from "./TranslateButton";

interface SwipeableCommentItemProps {
  comment: CapsuleComment;
  onReply: (comment: CapsuleComment) => void;
}

function formatCommentTime(isoDate: string): string {
  const ts = new Date(isoDate).getTime();
  if (Number.isNaN(ts)) return "";
  const diffSec = Math.max(0, Math.floor((Date.now() - ts) / 1000));
  if (diffSec < 60) return "Just now";
  const mins = Math.floor(diffSec / 60);
  if (mins < 60) return `${mins}m ago`;
  const hrs = Math.floor(mins / 60);
  if (hrs < 24) return `${hrs}h ago`;
  const days = Math.floor(hrs / 24);
  if (days < 30) return `${days}d ago`;
  return new Date(ts).toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
  });
}

export default function SwipeableCommentItem({
  comment,
  onReply,
}: SwipeableCommentItemProps) {
  return (
    <div className="relative overflow-hidden rounded-xl">
      {/* Revealed Reply Indicator behind the comment */}
      <div className="absolute inset-y-0 left-0 flex items-center pl-3 text-[#7657E8] pointer-events-none">
        <Reply className="w-4 h-4" />
      </div>

      <motion.div
        drag="x"
        dragDirectionLock
        dragConstraints={{ left: 0, right: 64 }}
        dragElastic={0.18}
        dragSnapToOrigin
        onDragEnd={(_e, info) => {
          if (info.offset.x > 44) {
            onReply(comment);
          }
        }}
        className="relative flex items-start gap-2.5 bg-gray-50 dark:bg-neutral-800/70 p-2.5 rounded-xl touch-pan-y cursor-grab active:cursor-grabbing"
      >
        <ProfileAvatar src={comment.authorAvatar} size={26} />
        <div className="min-w-0 flex-1">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2 min-w-0">
              <p className="text-xs font-semibold text-[#111827] dark:text-neutral-200 truncate">
                {comment.authorName}
              </p>
              <span
                title={new Date(comment.createdAt).toLocaleString()}
                className="text-[11px] text-[#9CA3AF] dark:text-neutral-500 shrink-0"
              >
                {formatCommentTime(comment.createdAt)}
              </span>
            </div>
            <button
              type="button"
              onClick={() => onReply(comment)}
              aria-label={`Reply to ${comment.authorName}`}
              className="text-[11px] font-semibold text-[#7657E8] hover:underline inline-flex items-center gap-1 shrink-0"
            >
              <Reply className="w-3 h-3" /> Reply
            </button>
          </div>
          <p className="text-xs text-[#6B7280] dark:text-neutral-300 mt-0.5 break-words">
            {comment.content}
          </p>
          <TranslateButton text={comment.content} compact />
        </div>
      </motion.div>
    </div>
  );
}
