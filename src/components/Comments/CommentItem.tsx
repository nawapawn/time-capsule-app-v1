"use client";

import React, { useRef, useState } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import { Reply } from "lucide-react";
import type { CapsuleComment } from "@/types";
import ProfileAvatar from "@/components/ProfileAvatar";
import TranslateButton from "@/components/TranslateButton";
import { CommentActions, CommentLikeButton } from "./CommentActions";
import CommentMoreMenu from "./CommentMoreMenu";

function parseUTCDate(iso: string): Date {
  if (!iso) return new Date();
  if (/^\d{4}-\d{2}-\d{2} \d{2}:\d{2}:\d{2}/.test(iso)) {
    return new Date(iso.replace(" ", "T") + "Z");
  }
  return new Date(iso);
}

function formatIGTime(iso: string): string {
  const date = parseUTCDate(iso);
  const diffSec = Math.max(0, Math.floor((Date.now() - date.getTime()) / 1000));
  if (diffSec < 60) return "now";
  const mins = Math.floor(diffSec / 60);
  if (mins < 60) return `${mins}m`;
  const hrs = Math.floor(mins / 60);
  if (hrs < 24) return `${hrs}h`;
  const days = Math.floor(hrs / 24);
  if (days < 7) return `${days}d`;
  const weeks = Math.floor(days / 7);
  if (weeks < 52) return `${weeks}w`;
  return date.toLocaleDateString("en-US", { month: "short", day: "numeric" });
}

interface CommentItemProps {
  comment: CapsuleComment;
  isReply?: boolean;
  isOwnComment: boolean;
  canDelete: boolean;
  liked: boolean;
  likesCount: number;
  onToggleLike: () => void;
  onReply: (comment: CapsuleComment) => void;
  onRequestDelete: (comment: CapsuleComment) => void;
}

const SWIPE_THRESHOLD = 52;
const MAX_SWIPE = 72;

export default function CommentItem({
  comment,
  isReply = false,
  isOwnComment,
  canDelete,
  liked,
  likesCount,
  onToggleLike,
  onReply,
  onRequestDelete,
}: CommentItemProps) {
  const [offsetX, setOffsetX] = useState(0);
  const [swiping, setSwiping] = useState(false);
  const startRef = useRef<{ x: number; y: number } | null>(null);

  // Swipe right for other users' comments, swipe left for own comments
  const handleTouchStart = (e: React.TouchEvent) => {
    const t = e.touches[0];
    startRef.current = { x: t.clientX, y: t.clientY };
    setSwiping(true);
  };

  const handleTouchMove = (e: React.TouchEvent) => {
    if (!startRef.current) return;
    const t = e.touches[0];
    const dx = t.clientX - startRef.current.x;
    const dy = t.clientY - startRef.current.y;

    if (Math.abs(dy) > Math.abs(dx) && Math.abs(offsetX) < 8) return;

    if (isOwnComment && dx < 0) {
      setOffsetX(Math.max(dx, -MAX_SWIPE));
    } else if (!isOwnComment && dx > 0) {
      setOffsetX(Math.min(dx, MAX_SWIPE));
    }
  };

  const handleTouchEnd = () => {
    if (Math.abs(offsetX) >= SWIPE_THRESHOLD) {
      if (typeof navigator !== "undefined" && "vibrate" in navigator) {
        try {
          navigator.vibrate(12);
        } catch {
          // ignore
        }
      }
      onReply(comment);
    }
    setOffsetX(0);
    setSwiping(false);
    startRef.current = null;
  };

  const fullTimestamp = parseUTCDate(comment.createdAt).toLocaleString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
    hour: "numeric",
    minute: "2-digit",
  });

  return (
    <motion.div
      initial={{ opacity: 0, y: 6 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
      className="relative overflow-visible group/comment"
      data-no-tab-swipe="true"
    >
      {/* Swipe-to-Reply indicator */}
      {Math.abs(offsetX) > 10 && (
        <div
          className={`absolute inset-y-0 flex items-center pointer-events-none ${
            isOwnComment ? "right-2" : "left-2"
          }`}
          style={{ opacity: Math.min(1, Math.abs(offsetX) / SWIPE_THRESHOLD) }}
        >
          <span className="w-7 h-7 rounded-full bg-[#F1EDFF] dark:bg-violet-950/80 text-[#7657E8] dark:text-violet-300 flex items-center justify-center">
            <Reply className="w-3.5 h-3.5" />
          </span>
        </div>
      )}

      {/* Compact Instagram-Style Row */}
      <div
        onTouchStart={handleTouchStart}
        onTouchMove={handleTouchMove}
        onTouchEnd={handleTouchEnd}
        style={{
          transform: `translateX(${offsetX}px)`,
          transition: swiping ? "none" : "transform 220ms cubic-bezier(0.22, 1, 0.36, 1)",
        }}
        className="flex items-start gap-2.5 py-1.5"
      >
        <Link
          href={`/profile/${comment.userId}`}
          className="shrink-0 mt-0.5 hover:opacity-85 transition-opacity"
        >
          <ProfileAvatar src={comment.authorAvatar} size={isReply ? 28 : 36} />
        </Link>

        <div className="min-w-0 flex-1">
          <p className="text-[13px] leading-snug text-[#111827] dark:text-neutral-100 break-words">
            <Link
              href={`/profile/${comment.userId}`}
              className="font-semibold mr-1.5 text-[#111827] dark:text-white hover:text-[#7657E8] dark:hover:text-violet-400 transition-colors"
            >
              {comment.authorName}
            </Link>
            <span className="whitespace-pre-wrap">{comment.content}</span>
          </p>

          <div className="flex items-center flex-wrap gap-x-3">
            <CommentActions
              timestamp={formatIGTime(comment.createdAt)}
              fullTimestamp={fullTimestamp}
              likesCount={likesCount}
              onReply={() => onReply(comment)}
              moreMenu={
                <CommentMoreMenu
                  canDelete={canDelete}
                  onDelete={() => onRequestDelete(comment)}
                />
              }
            />
            <div className="mt-1">
              <TranslateButton text={comment.content} />
            </div>
          </div>
        </div>

        <CommentLikeButton liked={liked} onToggle={onToggleLike} />
      </div>
    </motion.div>
  );
}
