// src/components/Home/FeedCapsuleCard.tsx
"use client";

import React, { useState, useEffect, RefObject } from "react";
import Link from "next/link";
import {
  Eye,
  Bookmark,
  Share2,
  MessageCircle,
  Lock,
  Unlock,
  Heart,
} from "lucide-react";
import { formatViews, formatCountdown } from "@/utils/capsuleUtils";
import type { Capsule, CapsuleComment } from "@/types";
import ProfileAvatar from "../ProfileAvatar";
import CapsuleImages from "../CapsuleImages";

interface Props {
  capsule: Capsule;
  onBookmark: (capsule: Capsule) => void;
  onShare?: (
    capsule: Capsule,
    ref: RefObject<HTMLButtonElement | null>
  ) => void;
  rank?: number;
  size?: "small" | "large";
  shareRef?: RefObject<HTMLButtonElement | null>;
}

const FeedCapsuleCard: React.FC<Props> = ({
  capsule,
  onBookmark,
  onShare,
  rank,
  size = "large",
  shareRef,
}) => {
  const [countdown, setCountdown] = useState(() =>
    formatCountdown(capsule.unlockAt)
  );
  const [liked, setLiked] = useState(Boolean(capsule.liked));
  const [likesCount, setLikesCount] = useState(capsule.likesCount ?? 0);
  const [comments, setComments] = useState<CapsuleComment[]>([]);
  const [commentsLoaded, setCommentsLoaded] = useState(false);
  const [showComments, setShowComments] = useState(false);
  const [commentText, setCommentText] = useState("");
  const [submittingComment, setSubmittingComment] = useState(false);

  useEffect(() => {
    setLiked(Boolean(capsule.liked));
    setLikesCount(capsule.likesCount ?? 0);
  }, [capsule.liked, capsule.likesCount]);

  useEffect(() => {
    const update = () => setCountdown(formatCountdown(capsule.unlockAt));
    update();
    const interval = setInterval(update, 1000);
    return () => clearInterval(interval);
  }, [capsule.unlockAt]);

  const handleLike = async () => {
    const res = await fetch(`/api/capsules/${capsule.id}/like`, {
      method: "POST",
    });
    if (res.status === 401) {
      window.location.href = "/login";
      return;
    }
    if (res.ok) {
      const data = (await res.json()) as { liked: boolean; likesCount: number };
      setLiked(data.liked);
      setLikesCount(data.likesCount);
    }
  };

  const toggleComments = async () => {
    const next = !showComments;
    setShowComments(next);
    if (next && !commentsLoaded) {
      try {
        const res = await fetch(`/api/capsules/${capsule.id}/comments`);
        if (res.ok) {
          const data = (await res.json()) as { comments: CapsuleComment[] };
          setComments(data.comments || []);
        }
      } catch {
        // ignore
      } finally {
        setCommentsLoaded(true);
      }
    }
  };

  const handleAddComment = async (e: React.FormEvent) => {
    e.preventDefault();
    const text = commentText.trim();
    if (!text) return;

    setSubmittingComment(true);
    try {
      const res = await fetch(`/api/capsules/${capsule.id}/comments`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ content: text }),
      });

      if (res.status === 401) {
        window.location.href = "/login";
        return;
      }

      if (res.ok) {
        const data = (await res.json()) as { comment: CapsuleComment };
        setComments((prev) => [data.comment, ...prev]);
        setCommentText("");
      }
    } finally {
      setSubmittingComment(false);
    }
  };

  const isSmall = size === "small";
  const isLocked = new Date(capsule.unlockAt).getTime() > Date.now();

  return (
    <article className="bg-white/90 dark:bg-neutral-900/90 backdrop-blur-md rounded-2xl shadow-sm hover:shadow-md border border-gray-100 dark:border-neutral-800 overflow-hidden flex flex-col relative transition-all">
      {/* Mood badge */}
      {capsule.mood && (
        <div className="absolute top-3 right-3 flex items-center gap-1 bg-white/95 dark:bg-neutral-900/95 backdrop-blur-sm px-2.5 py-1 rounded-full shadow-sm z-10 border border-gray-100 dark:border-neutral-800">
          <span className={`text-xs font-semibold px-1.5 py-0.5 rounded-full ${capsule.mood.color}`}>
            {capsule.mood.emoji} {capsule.mood.name}
          </span>
        </div>
      )}

      {/* Rank badge */}
      {rank !== undefined && (
        <div className="absolute top-3 left-3 bg-amber-400 text-amber-950 font-bold text-xs w-6 h-6 rounded-full flex items-center justify-center shadow z-10">
          {rank}
        </div>
      )}

      {/* Cover / Multi-Image Gallery (respects user-selected size) */}
      <Link
        href={`/capsule/${capsule.id}`}
        className="block relative w-full overflow-hidden bg-gradient-to-br from-violet-100/60 via-indigo-50/40 to-pink-100/50 dark:from-violet-950/50 dark:via-neutral-900 dark:to-fuchsia-950/40 p-3"
      >
        {capsule.images && capsule.images.length > 0 ? (
          <CapsuleImages
            images={capsule.images}
            imageSize={capsule.imageSize}
            alt={capsule.title}
            blurred={isLocked}
            compact={isSmall}
          />
        ) : (
          <div
            className={`w-full flex items-center justify-center text-violet-300 dark:text-violet-700 ${
              isSmall ? "h-24" : "h-32"
            }`}
          >
            {isLocked ? (
              <Lock className="w-10 h-10" />
            ) : (
              <Unlock className="w-10 h-10" />
            )}
          </div>
        )}

        {isLocked && (
          <div className="absolute inset-0 bg-black/35 flex flex-col items-center justify-center text-white p-4 text-center">
            <Lock className="w-6 h-6 mb-1" />
            <span className="text-[11px] font-semibold uppercase tracking-wider opacity-90">
              Time-Locked
            </span>
            <span className="text-sm font-bold mt-0.5">{countdown}</span>
          </div>
        )}
      </Link>

      {/* Body */}
      <div className="p-4 flex flex-col gap-2.5">
        <Link href={`/capsule/${capsule.id}`} className="group">
          <h3
            className={`font-bold text-gray-900 dark:text-white group-hover:text-violet-600 dark:group-hover:text-violet-400 transition line-clamp-1 ${
              isSmall ? "text-sm" : "text-lg"
            }`}
          >
            {capsule.title}
          </h3>
        </Link>

        {!isLocked && capsule.content && !isSmall && (
          <p className="text-sm text-gray-600 dark:text-neutral-300 line-clamp-3 whitespace-pre-wrap">
            {capsule.content}
          </p>
        )}

        {/* Creator */}
        <div className="flex items-center gap-2">
          <ProfileAvatar src={capsule.creatorAvatar} size={isSmall ? 22 : 28} />
          <span className="text-xs font-medium text-gray-700 dark:text-neutral-300 truncate">
            {capsule.creator}
          </span>
        </div>

        {/* Countdown status */}
        <p className="text-xs font-semibold text-violet-600 dark:text-violet-400">
          {isLocked ? `Opening in: ${countdown}` : "Opened · Tap to reveal"}
        </p>

        {/* Actions */}
        <div className="flex items-center justify-between pt-2 border-t border-gray-100 dark:border-neutral-800 text-gray-500 dark:text-neutral-400">
          <div className="flex items-center gap-3 text-xs">
            <button
              type="button"
              onClick={handleLike}
              aria-label="Like capsule"
              className={`inline-flex items-center gap-1 font-medium transition ${
                liked
                  ? "text-rose-500"
                  : "text-gray-400 hover:text-rose-500 dark:text-neutral-400"
              }`}
            >
              <Heart className="w-4 h-4" fill={liked ? "currentColor" : "none"} />
              <span>{likesCount}</span>
            </button>

            <span className="inline-flex items-center gap-1">
              <Eye className="w-4 h-4" />
              <span>{formatViews(capsule.views)}</span>
            </span>
          </div>

          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => onBookmark(capsule)}
              aria-label="Bookmark capsule"
              className={`transition ${
                capsule.bookmarked
                  ? "text-violet-600 dark:text-violet-400"
                  : "text-gray-400 hover:text-gray-700 dark:hover:text-white"
              }`}
            >
              <Bookmark
                className="w-4 h-4"
                fill={capsule.bookmarked ? "currentColor" : "none"}
              />
            </button>

            <button
              type="button"
              ref={shareRef ?? undefined}
              onClick={() => onShare?.(capsule, shareRef ?? React.createRef())}
              aria-label="Share capsule"
              className="text-gray-400 hover:text-gray-700 dark:hover:text-white transition"
            >
              <Share2 className="w-4 h-4" />
            </button>

            {!isSmall && (
              <button
                type="button"
                onClick={toggleComments}
                aria-label="Comments"
                className="flex items-center gap-1 text-gray-400 hover:text-gray-700 dark:hover:text-white transition text-xs"
              >
                <MessageCircle className="w-4 h-4" />
                <span>{commentsLoaded ? comments.length : capsule.commentCount ?? 0}</span>
              </button>
            )}
          </div>
        </div>

        {/* Comments drawer */}
        {showComments && !isSmall && (
          <div className="pt-3 border-t border-gray-100 dark:border-neutral-800 space-y-3">
            <form onSubmit={handleAddComment} className="flex gap-2">
              <input
                type="text"
                value={commentText}
                onChange={(e) => setCommentText(e.target.value)}
                placeholder="Write a comment..."
                className="flex-1 text-sm px-3 py-2 rounded-xl border border-gray-200 dark:border-neutral-700 bg-gray-50 dark:bg-neutral-800 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-violet-400"
              />
              <button
                type="submit"
                disabled={submittingComment || !commentText.trim()}
                className="px-3.5 py-2 rounded-xl bg-gray-900 dark:bg-white text-white dark:text-gray-900 text-xs font-semibold hover:opacity-90 disabled:opacity-50 transition"
              >
                Post
              </button>
            </form>

            {comments.length === 0 ? (
              <p className="text-xs text-gray-400 text-center py-2">
                No comments yet. Be the first!
              </p>
            ) : (
              <div className="space-y-2 max-h-52 overflow-y-auto pr-1">
                {comments.map((cm) => (
                  <div
                    key={cm.id}
                    className="flex items-start gap-2 bg-gray-50 dark:bg-neutral-800/70 p-2.5 rounded-xl"
                  >
                    <ProfileAvatar src={cm.authorAvatar} size={24} />
                    <div className="min-w-0 flex-1">
                      <p className="text-xs font-semibold text-gray-800 dark:text-neutral-200">
                        {cm.authorName}
                      </p>
                      <p className="text-xs text-gray-600 dark:text-neutral-300 break-words">
                        {cm.content}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </div>
    </article>
  );
};

export default FeedCapsuleCard;
