"use client";

import React from "react";
import { motion } from "framer-motion";
import { Heart } from "lucide-react";

interface CommentActionsProps {
  timestamp: string;
  fullTimestamp: string;
  likesCount: number;
  onReply: () => void;
  moreMenu?: React.ReactNode;
}

export function CommentActions({
  timestamp,
  fullTimestamp,
  likesCount,
  onReply,
  moreMenu,
}: CommentActionsProps) {
  return (
    <div className="flex items-center flex-wrap gap-x-3 gap-y-1 mt-1 text-[11px] font-medium text-[#8A8A94] dark:text-neutral-400">
      <span title={fullTimestamp} className="tabular-nums">
        {timestamp}
      </span>
      {likesCount > 0 && (
        <span className="font-semibold text-[#6B7280] dark:text-neutral-300 tabular-nums">
          {likesCount.toLocaleString()} {likesCount === 1 ? "like" : "likes"}
        </span>
      )}
      <button
        type="button"
        onClick={onReply}
        className="font-semibold text-[#8A8A94] dark:text-neutral-400 hover:text-[#7657E8] dark:hover:text-violet-400 transition-colors cursor-pointer"
      >
        Reply
      </button>
      {moreMenu}
    </div>
  );
}

interface CommentLikeButtonProps {
  liked: boolean;
  onToggle: () => void;
}

export function CommentLikeButton({ liked, onToggle }: CommentLikeButtonProps) {
  return (
    <motion.button
      type="button"
      onClick={onToggle}
      whileTap={{ scale: 0.8 }}
      aria-label={liked ? "Unlike comment" : "Like comment"}
      className={`shrink-0 p-1.5 -mr-1 rounded-full transition-colors cursor-pointer ${
        liked
          ? "text-[#7657E8] dark:text-violet-400"
          : "text-[#8A8A94] dark:text-neutral-500 hover:text-[#111827] dark:hover:text-neutral-300"
      }`}
    >
      <motion.span
        key={liked ? "liked" : "unliked"}
        initial={liked ? { scale: 0.6 } : false}
        animate={{ scale: 1 }}
        transition={{ type: "spring", stiffness: 460, damping: 16 }}
        className="inline-flex"
      >
        <Heart className="w-3.5 h-3.5" fill={liked ? "currentColor" : "none"} />
      </motion.span>
    </motion.button>
  );
}
