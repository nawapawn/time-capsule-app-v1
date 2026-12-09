// src/components/Home/FeedCapsuleCard.tsx
"use client";

import React, { useState, useEffect, RefObject } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import {
  Eye,
  Bookmark,
  Share2,
  MessageCircle,
  Lock,
  Unlock,
  Heart,
  ChevronLeft,
  ChevronRight,
  MoreHorizontal,
  Sparkles,
  Globe,
  Shield,
  Pencil,
  Trash2,
  ExternalLink,
  Calendar,
  Clock,
} from "lucide-react";
import toast from "react-hot-toast";
import { formatViews, formatCountdown } from "@/utils/capsuleUtils";
import type { Capsule, CapsuleComment, ImageSizeOption } from "@/types";
import ProfileAvatar from "../ProfileAvatar";
import { useAuth } from "@/context/AuthContext";
import CreateCapsuleForm from "../CreateCapsuleForm";
import ConfirmationModal from "../ConfirmationModal";
import SwipeableCommentItem from "../SwipeableCommentItem";
import TranslateButton from "../TranslateButton";
import GlowingLockBadge from "../GlowingLockBadge";

interface Props {
  capsule: Capsule;
  onBookmark?: (capsule: Capsule) => void;
  onShare?: (
    capsule: Capsule,
    ref: RefObject<HTMLButtonElement | null>
  ) => void;
  rank?: number;
  size?: "small" | "large";
  shareRef?: RefObject<HTMLButtonElement | null>;
  showVisibility?: boolean;
  onUpdated?: (updated: Capsule) => void;
  onDeleted?: (id: string) => void;
}

const ASPECT_MAP: Record<ImageSizeOption, string> = {
  "1:1": "aspect-square",
  "4:5": "aspect-[4/5]",
  "3:4": "aspect-[3/4]",
  "1.91:1": "aspect-[1.91/1]",
  "9:16": "aspect-[9/16]",
};

const MEDIA_MAX_WIDTH: Record<ImageSizeOption, string> = {
  "1:1": "max-w-full",
  "4:5": "max-w-[460px] mx-auto",
  "3:4": "max-w-[440px] mx-auto",
  "1.91:1": "max-w-full",
  "9:16": "max-w-[320px] mx-auto",
};

function formatRelativeTime(isoDate: string): string {
  const diffSec = Math.max(0, Math.floor((Date.now() - new Date(isoDate).getTime()) / 1000));
  if (diffSec < 60) return "Just now";
  const mins = Math.floor(diffSec / 60);
  if (mins < 60) return `${mins}m ago`;
  const hrs = Math.floor(mins / 60);
  if (hrs < 24) return `${hrs}h ago`;
  const days = Math.floor(hrs / 24);
  if (days < 30) return `${days}d ago`;
  return new Date(isoDate).toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
  });
}

const FeedCapsuleCard: React.FC<Props> = ({
  capsule: initialCapsule,
  onBookmark,
  onShare,
  rank,
  size = "large",
  shareRef,
  showVisibility = false,
  onUpdated,
  onDeleted,
}) => {
  const { user } = useAuth();
  const [capsule, setCapsule] = useState<Capsule>(initialCapsule);
  const [deleted, setDeleted] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [deleteError, setDeleteError] = useState<string | null>(null);

  useEffect(() => {
    setCapsule(initialCapsule);
  }, [initialCapsule]);

  const isOwner = Boolean(user && user.id === capsule.userId);
  const [isRevealed, setIsRevealed] = useState<boolean>(true);
  const [isUnlockingAnim, setIsUnlockingAnim] = useState(false);

  useEffect(() => {
    if (!isOwner) {
      setIsRevealed(true);
      return;
    }
    try {
      const raw = localStorage.getItem("mc_revealed_capsules");
      const revealedIds: string[] = raw ? JSON.parse(raw) : [];
      setIsRevealed(revealedIds.includes(capsule.id));
    } catch {
      setIsRevealed(true);
    }
  }, [capsule.id, isOwner]);

  const handleRevealComplete = () => {
    setIsUnlockingAnim(false);
    setIsRevealed(true);
    try {
      const raw = localStorage.getItem("mc_revealed_capsules");
      const revealedIds: string[] = raw ? JSON.parse(raw) : [];
      if (!revealedIds.includes(capsule.id)) {
        revealedIds.push(capsule.id);
        localStorage.setItem("mc_revealed_capsules", JSON.stringify(revealedIds));
      }
    } catch {
      // ignore storage errors
    }
  };
  const [countdown, setCountdown] = useState(() =>
    formatCountdown(capsule.unlockAt)
  );
  const [liked, setLiked] = useState(Boolean(capsule.liked));
  const [likesCount, setLikesCount] = useState(capsule.likesCount ?? 0);
  const [activeImgIdx, setActiveImgIdx] = useState(0);
  const [expanded, setExpanded] = useState(false);

  const [comments, setComments] = useState<CapsuleComment[]>([]);
  const [commentsLoaded, setCommentsLoaded] = useState(false);
  const [showComments, setShowComments] = useState(false);
  const [commentText, setCommentText] = useState("");
  const [replyingTo, setReplyingTo] = useState<CapsuleComment | null>(null);
  const [submittingComment, setSubmittingComment] = useState(false);
  const cardSwipeRef = React.useRef<{ x: number; y: number } | null>(null);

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

    const finalContent = replyingTo
      ? `@${replyingTo.authorName} ${text}`
      : text;

    setSubmittingComment(true);
    try {
      const res = await fetch(`/api/capsules/${capsule.id}/comments`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ content: finalContent }),
      });

      if (res.status === 401) {
        window.location.href = "/login";
        return;
      }

      if (res.ok) {
        const data = (await res.json()) as { comment: CapsuleComment };
        setComments((prev) => [data.comment, ...prev]);
        setCommentText("");
        setReplyingTo(null);
      }
    } finally {
      setSubmittingComment(false);
    }
  };

  const handleTogglePrivacy = async () => {
    setMenuOpen(false);
    const nextVisibility = capsule.visibility === "private" ? "public" : "private";
    try {
      const res = await fetch(`/api/capsules/${capsule.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ visibility: nextVisibility }),
      });
      if (res.ok) {
        const json = (await res.json()) as { capsule?: Capsule };
        if (json.capsule) {
          setCapsule(json.capsule);
          onUpdated?.(json.capsule);
        }
        toast.success(
          nextVisibility === "private"
            ? "Capsule archived as Private"
            : "Capsule set to Public"
        );
      }
    } catch {
      toast.error("Failed to update privacy");
    }
  };

  const handleConfirmDelete = async () => {
    if (deleting) return;
    setDeleting(true);
    setDeleteError(null);
    try {
      const res = await fetch(`/api/capsules/${capsule.id}`, { method: "DELETE" });
      if (res.ok) {
        setShowDeleteModal(false);
        setDeleted(true);
        onDeleted?.(capsule.id);
        toast.success("Capsule deleted");
      } else {
        setDeleteError("Failed to delete capsule. Please try again.");
      }
    } catch {
      setDeleteError("Network error while deleting capsule.");
    } finally {
      setDeleting(false);
    }
  };

  if (deleted) return null;

  const isSmall = size === "small";
  // Trust server-side isLocked flag first, falling back to timestamp comparison
  const isLocked =
    capsule.isLocked || new Date(capsule.unlockAt).getTime() > Date.now();
  const formattedUnlockDateTime = new Date(capsule.unlockAt).toLocaleString(
    "en-US",
    {
      month: "short",
      day: "numeric",
      year: "numeric",
      hour: "numeric",
      minute: "2-digit",
    }
  );
  const images = capsule.images && capsule.images.length > 0 ? capsule.images : [];
  const hasMultiple = images.length > 1;
  const aspectClass = isSmall
    ? "aspect-[4/3]"
    : ASPECT_MAP[capsule.imageSize] || "aspect-[4/5]";
  const mediaMaxWidth =
    MEDIA_MAX_WIDTH[capsule.imageSize] || "max-w-full";

  // Compact Popular Memories Carousel Card
  if (isSmall) {
    return (
      <article className="bg-white dark:bg-neutral-900 rounded-[18px] border border-[#E9E7F2] dark:border-neutral-800 shadow-sm overflow-hidden flex flex-col relative">
        {rank !== undefined && (
          <div className="absolute top-2.5 left-2.5 bg-amber-400 text-amber-950 font-bold text-xs w-6 h-6 rounded-full flex items-center justify-center shadow z-10">
            {rank}
          </div>
        )}
        {capsule.mood && (
          <div className="absolute top-2.5 right-2.5 bg-white/95 dark:bg-neutral-900/95 px-2 py-0.5 rounded-full shadow-sm z-10">
            <span className={`text-[11px] font-semibold ${capsule.mood.color} px-1 rounded-full`}>
              {capsule.mood.emoji} {capsule.mood.name}
            </span>
          </div>
        )}

        <Link
          href={`/capsule/${capsule.id}`}
          className="relative w-full aspect-[4/3] bg-gradient-to-br from-[#F1EDFF] to-[#FCE7F3] dark:from-violet-950/60 dark:to-neutral-900 overflow-hidden block"
        >
          {images[0] ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={images[0]}
              alt={capsule.title}
              loading="lazy"
              decoding="async"
              className={`w-full h-full object-cover ${isLocked ? "blur-[20px] scale-[1.14] brightness-90" : ""}`}
            />
          ) : (
            <div className="w-full h-full flex items-center justify-center text-[#7657E8]/40">
              {isLocked ? <Lock className="w-8 h-8" /> : <Unlock className="w-8 h-8" />}
            </div>
          )}
          {isLocked && (
            <div className="absolute inset-0 bg-[#7657E8]/20 flex items-center justify-center">
              <div className="w-10 h-10 rounded-full bg-[#7657E8]/90 text-white flex items-center justify-center shadow-lg">
                <Lock className="w-4 h-4" />
              </div>
            </div>
          )}
        </Link>

        <div className="p-3 space-y-2">
          <Link href={`/capsule/${capsule.id}`}>
            <h3 className="text-sm font-bold text-[#111827] dark:text-white line-clamp-1">
              {capsule.title}
            </h3>
          </Link>
          <div className="flex items-center gap-1.5">
            <ProfileAvatar src={capsule.creatorAvatar} size={20} />
            <span className="text-xs text-[#6B7280] dark:text-neutral-400 truncate">
              {capsule.creator}
            </span>
          </div>
          <div className="flex items-center justify-between pt-1.5 border-t border-[#F3F2F8] dark:border-neutral-800 text-xs text-[#6B7280]">
            <span className="inline-flex items-center gap-1">
              <Heart className="w-3.5 h-3.5" /> {likesCount}
            </span>
            <span className="inline-flex items-center gap-1">
              <Eye className="w-3.5 h-3.5" /> {formatViews(capsule.views)}
            </span>
          </div>
        </div>
      </article>
    );
  }

  // Full Instagram Feed x Memory Capsule Card
  return (
    <motion.article
      initial={{ opacity: 0, y: 14 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.08 }}
      transition={{ duration: 0.25, ease: "easeOut" }}
      className="bg-white dark:bg-neutral-900 rounded-[18px] border border-[#E9E7F2] dark:border-neutral-800 shadow-[0_6px_24px_-8px_rgba(17,24,39,0.08)] hover:shadow-[0_12px_30px_-10px_rgba(118,87,232,0.16)] md:hover:-translate-y-0.5 overflow-hidden flex flex-col transition-all duration-200"
    >
      {/* A. Post Header */}
      <div className="flex items-center justify-between px-4 py-3.5">
        <div className="flex items-center gap-3 min-w-0">
          <ProfileAvatar src={capsule.creatorAvatar} alt={capsule.creator} size={38} />
          <div className="min-w-0">
            <p className="text-sm font-bold text-[#111827] dark:text-white truncate">
              {capsule.creator}
            </p>
            <p className="text-xs text-[#6B7280] dark:text-neutral-400">
              {formatRelativeTime(capsule.createdAt)}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          {showVisibility && (
            <span
              className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-semibold ${
                capsule.visibility === "public"
                  ? "bg-[#F1EDFF] text-[#7657E8]"
                  : "bg-gray-100 dark:bg-neutral-800 text-[#6B7280] dark:text-neutral-300"
              }`}
            >
              {capsule.visibility === "public" ? (
                <>
                  <Globe className="w-3 h-3" /> Public
                </>
              ) : (
                <>
                  <Shield className="w-3 h-3" /> Private
                </>
              )}
            </span>
          )}
          <div className="relative">
            <button
              type="button"
              onClick={() => setMenuOpen((prev) => !prev)}
              aria-label="Capsule options"
              className="p-2 rounded-full text-[#6B7280] hover:bg-[#F1EDFF] hover:text-[#7657E8] transition"
            >
              <MoreHorizontal className="w-5 h-5" />
            </button>

            {menuOpen && (
              <>
                <div
                  className="fixed inset-0 z-20"
                  onClick={() => setMenuOpen(false)}
                />
                <div className="absolute right-0 mt-1.5 w-48 rounded-2xl bg-white dark:bg-neutral-900 border border-[#E9E7F2] dark:border-neutral-800 shadow-xl p-1.5 z-30 space-y-0.5 text-sm">
                  <Link
                    href={`/capsule/${capsule.id}`}
                    onClick={() => setMenuOpen(false)}
                    className="flex items-center gap-2.5 px-3 py-2 rounded-xl text-[#111827] dark:text-neutral-200 hover:bg-[#F5F2FF] dark:hover:bg-neutral-800 transition text-xs font-semibold"
                  >
                    <ExternalLink className="w-3.5 h-3.5 text-[#7657E8]" />
                    Open Full Page
                  </Link>

                  {isOwner && isLocked && (
                    <button
                      type="button"
                      onClick={() => {
                        setMenuOpen(false);
                        setShowEditModal(true);
                      }}
                      className="w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-[#7657E8] hover:bg-[#F1EDFF] transition text-xs font-semibold text-left"
                    >
                      <Pencil className="w-3.5 h-3.5" />
                      Edit Capsule
                    </button>
                  )}

                  {isOwner && !isLocked && (
                    <button
                      type="button"
                      onClick={handleTogglePrivacy}
                      className="w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-[#111827] dark:text-neutral-200 hover:bg-[#F5F2FF] dark:hover:bg-neutral-800 transition text-xs font-semibold text-left"
                    >
                      {capsule.visibility === "private" ? (
                        <>
                          <Globe className="w-3.5 h-3.5 text-[#7657E8]" />
                          Make Public
                        </>
                      ) : (
                        <>
                          <Shield className="w-3.5 h-3.5 text-[#7657E8]" />
                          Archive Private
                        </>
                      )}
                    </button>
                  )}

                  {isOwner && (
                    <button
                      type="button"
                      onClick={() => {
                        setMenuOpen(false);
                        setDeleteError(null);
                        setShowDeleteModal(true);
                      }}
                      className="w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/40 transition text-xs font-semibold text-left"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                      Delete Capsule
                    </button>
                  )}
                </div>
              </>
            )}
          </div>

          {showEditModal && (
            <CreateCapsuleForm
              editCapsuleId={capsule.id}
              onUpdate={(updated) => {
                setCapsule(updated);
                onUpdated?.(updated);
              }}
              onClose={() => setShowEditModal(false)}
            />
          )}

          <ConfirmationModal
            isOpen={showDeleteModal}
            loading={deleting}
            error={deleteError}
            onCancel={() => setShowDeleteModal(false)}
            onConfirm={handleConfirmDelete}
          />
        </div>
      </div>

      {/* B. Hero Media Carousel Section (auto-adapts to user-selected IG aspect ratio) */}
      <div className="px-3 sm:px-4">
        <div
          className={`relative w-full ${
            images.length > 0 ? `${aspectClass} ${mediaMaxWidth}` : "aspect-[16/9]"
          } rounded-2xl overflow-hidden bg-gradient-to-br from-[#F1EDFF] via-indigo-50 to-[#FCE7F3] dark:from-violet-950/60 dark:via-neutral-900 dark:to-fuchsia-950/40`}
        >
          {/* Image Counter Pill (Top Left) */}
          {hasMultiple && (
            <div className="absolute top-3 left-3 z-20 px-2.5 py-1 rounded-full bg-[#111827]/70 text-white text-xs font-semibold tabular-nums">
              {activeImgIdx + 1} / {images.length}
            </div>
          )}

          {/* Mood Badge (Top Right) */}
          {capsule.mood && (
            <div className="absolute top-3 right-3 z-20 bg-white/95 dark:bg-neutral-900/95 backdrop-blur-sm px-2.5 py-1 rounded-full shadow-sm border border-[#E9E7F2] dark:border-neutral-800">
              <span className={`text-xs font-semibold px-1 rounded-full ${capsule.mood.color}`}>
                {capsule.mood.emoji} {capsule.mood.name}
              </span>
            </div>
          )}

          {/* Media Image */}
          <Link href={`/capsule/${capsule.id}`} className="block w-full h-full">
            {images.length > 0 ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={images[activeImgIdx] || images[0]}
                alt={capsule.title}
                loading="lazy"
                decoding="async"
                className={`w-full h-full object-cover object-center transition-all duration-700 ${
                  isLocked || (isOwner && !isRevealed && !isUnlockingAnim)
                    ? "blur-[24px] scale-[1.14] brightness-90"
                    : ""
                }`}
              />
            ) : (
              <div className="w-full h-full flex flex-col items-center justify-center text-[#7657E8]/40 gap-2">
                {isLocked ? (
                  <Lock className="w-12 h-12" />
                ) : (
                  <Unlock className="w-12 h-12" />
                )}
              </div>
            )}
          </Link>

          {/* C. Capsule Lock Effect Overlay (Locked OR Owner Ready-to-Unlock with Cinematic Effect) */}
          {(isLocked || (isOwner && !isRevealed)) && (
            isLocked ? (
              <Link
                href={`/capsule/${capsule.id}`}
                className="absolute inset-0 z-10 bg-gradient-to-b from-[#1e103c]/40 via-[#7657E8]/30 to-[#1e103c]/50 backdrop-blur-[12px] flex flex-col items-center justify-center overflow-hidden"
              >
                <GlowingLockBadge className="w-full max-w-full" />
                <span className="mt-1 sm:mt-2 px-3.5 py-1 rounded-full bg-[#111827]/45 backdrop-blur-md border border-white/20 text-[11px] sm:text-xs font-semibold text-white tracking-wide">
                  This memory is still locked
                </span>
              </Link>
            ) : (
              <div
                className={`absolute inset-0 z-10 flex flex-col items-center justify-center overflow-hidden transition-all duration-700 ${
                  isUnlockingAnim
                    ? "bg-transparent backdrop-blur-0 pointer-events-none"
                    : "bg-gradient-to-b from-[#1e103c]/35 via-[#7657E8]/30 to-[#1e103c]/45 backdrop-blur-[12px]"
                }`}
              >
                <GlowingLockBadge
                  className="w-full max-w-full"
                  canUnlock={true}
                  onUnlockStart={() => setIsUnlockingAnim(true)}
                  onUnlockComplete={handleRevealComplete}
                />
                {!isUnlockingAnim && (
                  <span className="mt-1 sm:mt-2 px-3.5 py-1 rounded-full bg-[#7657E8]/90 backdrop-blur-md border border-white/30 text-[11px] sm:text-xs font-semibold text-white tracking-wide shadow-[0_0_20px_rgba(118,87,232,0.6)] pointer-events-none animate-pulse">
                    Tap to unlock your memory
                  </span>
                )}
              </div>
            )
          )}

          {/* Carousel Prev / Next Arrows */}
          {hasMultiple && (
            <>
              {activeImgIdx > 0 && (
                <button
                  type="button"
                  onClick={(e) => {
                    e.preventDefault();
                    setActiveImgIdx((i) => Math.max(0, i - 1));
                  }}
                  aria-label="Previous photo"
                  className="absolute left-2.5 top-1/2 -translate-y-1/2 z-20 w-8 h-8 rounded-full bg-white/90 hover:bg-white text-[#111827] flex items-center justify-center shadow-md transition"
                >
                  <ChevronLeft className="w-4 h-4" />
                </button>
              )}
              {activeImgIdx < images.length - 1 && (
                <button
                  type="button"
                  onClick={(e) => {
                    e.preventDefault();
                    setActiveImgIdx((i) => Math.min(images.length - 1, i + 1));
                  }}
                  aria-label="Next photo"
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 z-20 w-8 h-8 rounded-full bg-white/90 hover:bg-white text-[#111827] flex items-center justify-center shadow-md transition"
                >
                  <ChevronRight className="w-4 h-4" />
                </button>
              )}

              {/* Carousel Dots */}
              <div className="absolute bottom-3 left-1/2 -translate-x-1/2 z-20 flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-[#111827]/45">
                {images.map((_, idx) => (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => setActiveImgIdx(idx)}
                    aria-label={`Go to photo ${idx + 1}`}
                    className={`rounded-full transition-all ${
                      idx === activeImgIdx
                        ? "w-2 h-2 bg-white"
                        : "w-1.5 h-1.5 bg-white/55"
                    }`}
                  />
                ))}
              </div>
            </>
          )}
        </div>
      </div>

      {/* D. Interaction Bar */}
      <div className="flex items-center justify-between px-4 pt-3.5 pb-2">
        <div className="flex items-center gap-4">
          <motion.button
            type="button"
            whileTap={{ scale: 0.85 }}
            onClick={handleLike}
            aria-label="Like capsule"
            className={`inline-flex items-center gap-1.5 text-sm font-semibold transition ${
              liked
                ? "text-rose-500"
                : "text-[#111827] dark:text-neutral-200 hover:text-rose-500"
            }`}
          >
            <motion.span
              key={liked ? "liked" : "unliked"}
              initial={liked ? { scale: 0.7 } : false}
              animate={{ scale: 1 }}
              transition={{ type: "spring", stiffness: 450, damping: 16 }}
              className="inline-flex"
            >
              <Heart className="w-5 h-5" fill={liked ? "currentColor" : "none"} />
            </motion.span>
            <span className="tabular-nums">{likesCount}</span>
          </motion.button>

          <button
            type="button"
            onClick={toggleComments}
            aria-label="Comments"
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#111827] dark:text-neutral-200 hover:text-[#7657E8] transition"
          >
            <MessageCircle className="w-5 h-5" />
            <span className="tabular-nums">
              {commentsLoaded ? comments.length : capsule.commentCount ?? 0}
            </span>
          </button>

          <span className="inline-flex items-center gap-1 text-xs text-[#6B7280] dark:text-neutral-400">
            <Eye className="w-4 h-4" />
            <span className="tabular-nums">{formatViews(capsule.views)}</span>
          </span>
        </div>

        <div className="flex items-center gap-3">
          {onBookmark && (
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                onBookmark(capsule);
              }}
              aria-label="Bookmark capsule"
              className={`p-1.5 rounded-lg transition ${
                capsule.bookmarked
                  ? "text-[#7657E8]"
                  : "text-[#111827] dark:text-neutral-200 hover:text-[#7657E8]"
              }`}
            >
              <Bookmark
                className="w-5 h-5"
                fill={capsule.bookmarked ? "currentColor" : "none"}
              />
            </button>
          )}

          <button
            type="button"
            ref={shareRef ?? undefined}
            onClick={() => onShare?.(capsule, shareRef ?? React.createRef())}
            aria-label="Share capsule"
            className="p-1.5 rounded-lg text-[#111827] dark:text-neutral-200 hover:text-[#7657E8] transition"
          >
            <Share2 className="w-5 h-5" />
          </button>
        </div>
      </div>

      {/* E. Caption (supports safe Swipe Right = Save, Swipe Left = Share) */}
      <div
        data-no-tab-swipe
        onTouchStart={(e) => {
          const t = e.touches[0];
          cardSwipeRef.current = { x: t.clientX, y: t.clientY };
        }}
        onTouchEnd={(e) => {
          if (!cardSwipeRef.current) return;
          const t = e.changedTouches[0];
          const dx = t.clientX - cardSwipeRef.current.x;
          const dy = t.clientY - cardSwipeRef.current.y;
          cardSwipeRef.current = null;
          if (Math.abs(dy) > 35) return;
          if (dx > 75 && onBookmark) {
            onBookmark(capsule);
            toast.success(capsule.bookmarked ? "Removed from Saved" : "Saved capsule!");
          } else if (dx < -75) {
            onShare?.(capsule, shareRef ?? React.createRef());
          }
        }}
        className="px-4 pb-3 space-y-1"
      >
        <Link href={`/capsule/${capsule.id}`} className="block group">
          <h3 className="text-base font-bold text-[#111827] dark:text-white group-hover:text-[#7657E8] transition">
            {capsule.title}
          </h3>
        </Link>

        {!isLocked && capsule.content && (
          <div className="text-sm text-[#6B7280] dark:text-neutral-300 leading-relaxed">
            <p className={expanded ? "whitespace-pre-wrap" : "line-clamp-2 whitespace-pre-wrap"}>
              {capsule.content}
            </p>
            {capsule.content.length > 110 && (
              <button
                type="button"
                onClick={() => setExpanded((prev) => !prev)}
                className="text-xs font-semibold text-[#7657E8] mt-0.5 hover:underline"
              >
                {expanded ? "Show less" : "more"}
              </button>
            )}
            <TranslateButton text={`${capsule.title}\n${capsule.content}`} />
          </div>
        )}
      </div>

      {/* F. Capsule Status Bar (LOCKED vs OPENED) */}
      <div className="px-4 pb-4">
        <Link
          href={`/capsule/${capsule.id}`}
          className="w-full flex items-center justify-between gap-3 px-4 py-3 rounded-2xl bg-[#F1EDFF] dark:bg-violet-950/60 text-[#7657E8] dark:text-violet-300 hover:bg-[#E7E0FF] dark:hover:bg-violet-950 transition"
        >
          {isLocked ? (
            <>
              <div className="flex items-center gap-2 min-w-0">
                <Calendar className="w-4 h-4 shrink-0" />
                <span className="text-xs sm:text-sm font-semibold text-[#111827] dark:text-white truncate">
                  Opens on {formattedUnlockDateTime}
                </span>
              </div>
              <div className="flex items-center gap-1.5 shrink-0 pl-3 border-l border-[#D8CEFA] dark:border-violet-800 text-right">
                <Clock className="w-4 h-4 shrink-0" />
                <div className="leading-tight">
                  <p className="text-xs sm:text-sm font-extrabold tabular-nums">
                    {countdown}
                  </p>
                  <p className="text-[10px] text-[#6B7280] dark:text-violet-300/80">
                    until unlock
                  </p>
                </div>
              </div>
            </>
          ) : (
            <div className="flex items-center gap-2 min-w-0">
              <Sparkles className="w-4 h-4 shrink-0" />
              <span className="text-xs sm:text-sm font-semibold truncate">
                Opened · Revealed on {formattedUnlockDateTime}
              </span>
            </div>
          )}
        </Link>
      </div>

      {/* Inline Comments Drawer (with Swipe-to-Reply) */}
      {showComments && (
        <div
          data-no-tab-swipe
          className="px-4 pb-4 pt-3 border-t border-[#F3F2F8] dark:border-neutral-800 space-y-3"
        >
          {replyingTo && (
            <div className="flex items-center justify-between gap-2 px-3 py-1.5 rounded-xl bg-[#F1EDFF] dark:bg-violet-950/60 text-xs">
              <div className="min-w-0 truncate">
                <span className="font-bold text-[#7657E8]">
                  Replying to {replyingTo.authorName}:
                </span>{" "}
                <span className="text-[#6B7280] dark:text-neutral-300">
                  {replyingTo.content}
                </span>
              </div>
              <button
                type="button"
                onClick={() => setReplyingTo(null)}
                className="text-[#7657E8] font-bold px-1"
                aria-label="Cancel reply"
              >
                ×
              </button>
            </div>
          )}

          <form onSubmit={handleAddComment} className="flex gap-2">
            <input
              type="text"
              value={commentText}
              onChange={(e) => setCommentText(e.target.value)}
              placeholder={
                replyingTo
                  ? `Reply to ${replyingTo.authorName}...`
                  : "Write a comment..."
              }
              className="flex-1 text-sm px-3.5 py-2 rounded-xl border border-[#E9E7F2] dark:border-neutral-700 bg-gray-50 dark:bg-neutral-800 text-[#111827] dark:text-white focus:outline-none focus:ring-2 focus:ring-[#7657E8]/30"
            />
            <button
              type="submit"
              disabled={submittingComment || !commentText.trim()}
              className="px-4 py-2 rounded-xl bg-[#7657E8] text-white text-xs font-semibold hover:bg-[#6546D6] disabled:opacity-50 transition"
            >
              Post
            </button>
          </form>

          {comments.length === 0 ? (
            <p className="text-xs text-[#6B7280] text-center py-2">
              No comments yet. Be the first!
            </p>
          ) : (
            <div className="space-y-2 max-h-56 overflow-y-auto pr-1">
              {comments.map((cm) => (
                <SwipeableCommentItem
                  key={cm.id}
                  comment={cm}
                  onReply={(target) => setReplyingTo(target)}
                />
              ))}
            </div>
          )}
        </div>
      )}
    </motion.article>
  );
};

export default FeedCapsuleCard;
