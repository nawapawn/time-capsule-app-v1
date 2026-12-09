// src/app/capsule/[id]/page.tsx
"use client";

import React, { useEffect, useState, useCallback } from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import { motion, AnimatePresence } from "framer-motion";
import {
  ArrowLeft,
  Lock,
  Unlock,
  Heart,
  Bookmark,
  Share2,
  Eye,
  MessageCircle,
  Sparkles,
  Globe,
  Shield,
  Send,
  Pencil,
  Trash2,
} from "lucide-react";
import toast, { Toaster } from "react-hot-toast";
import type { Capsule, CapsuleComment } from "@/types";
import { formatCountdown, formatViews } from "@/utils/capsuleUtils";
import ProfileAvatar from "@/components/ProfileAvatar";
import ConfettiBurst from "@/components/ConfettiBurst";
import CapsuleImages from "@/components/CapsuleImages";
import CreateCapsuleForm from "@/components/CreateCapsuleForm";
import ConfirmationModal from "@/components/ConfirmationModal";
import SwipeableCommentItem from "@/components/SwipeableCommentItem";
import TranslateButton from "@/components/TranslateButton";
import GlowingLockBadge from "@/components/GlowingLockBadge";
import { useAuth } from "@/context/AuthContext";

export default function CapsuleDetailPage() {
  const params = useParams<{ id: string }>();
  const router = useRouter();
  const { user } = useAuth();
  const id = params?.id;

  const [capsule, setCapsule] = useState<Capsule | null>(null);
  const [comments, setComments] = useState<CapsuleComment[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [countdown, setCountdown] = useState("");
  const [revealed, setRevealed] = useState(false);
  const [isUnlockingAnim, setIsUnlockingAnim] = useState(false);
  const [showConfetti, setShowConfetti] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [deleteError, setDeleteError] = useState<string | null>(null);
  const [commentText, setCommentText] = useState("");
  const [replyingTo, setReplyingTo] = useState<CapsuleComment | null>(null);
  const [postingComment, setPostingComment] = useState(false);

  const loadCapsule = useCallback(async () => {
    if (!id) return;
    setLoading(true);
    setError(null);
    try {
      const [capRes, comRes] = await Promise.all([
        fetch(`/api/capsules/${id}`, { cache: "no-store" }),
        fetch(`/api/capsules/${id}/comments`, { cache: "no-store" }),
      ]);

      if (!capRes.ok) {
        const errJson = (await capRes.json().catch(() => ({}))) as { error?: string };
        setError(errJson.error || "Capsule not found or private.");
        setLoading(false);
        return;
      }

      const capJson = (await capRes.json()) as { capsule: Capsule };
      setCapsule(capJson.capsule);

      // Check if user already revealed this unlocked capsule before
      const revealKey = `mc_revealed_${id}`;
      if (!capJson.capsule.isLocked && localStorage.getItem(revealKey)) {
        setRevealed(true);
      }

      if (comRes.ok) {
        const comJson = (await comRes.json()) as { comments: CapsuleComment[] };
        setComments(comJson.comments || []);
      }
    } catch {
      setError("Failed to load capsule.");
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    loadCapsule();
  }, [loadCapsule]);

  useEffect(() => {
    if (!capsule) return;
    const update = () => setCountdown(formatCountdown(capsule.unlockAt));
    update();
    const t = setInterval(update, 1000);
    return () => clearInterval(t);
  }, [capsule]);

  const handleReveal = () => {
    if (!capsule) return;
    setRevealed(true);
    setShowConfetti(true);
    localStorage.setItem(`mc_revealed_${capsule.id}`, "1");
    setTimeout(() => setShowConfetti(false), 4500);
  };

  const handleLike = async () => {
    if (!capsule) return;
    const res = await fetch(`/api/capsules/${capsule.id}/like`, { method: "POST" });
    if (res.status === 401) {
      router.push("/login");
      return;
    }
    if (res.ok) {
      const data = (await res.json()) as { liked: boolean; likesCount: number };
      setCapsule((prev) =>
        prev ? { ...prev, liked: data.liked, likesCount: data.likesCount } : prev
      );
    }
  };

  const handleBookmark = async () => {
    if (!capsule) return;
    const res = await fetch("/api/bookmarks", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ capsuleId: capsule.id }),
    });
    if (res.status === 401) {
      router.push("/login");
      return;
    }
    if (res.ok) {
      const data = (await res.json()) as { bookmarked: boolean };
      setCapsule((prev) =>
        prev ? { ...prev, bookmarked: data.bookmarked } : prev
      );
      toast.success(data.bookmarked ? "Saved to bookmarks" : "Removed from bookmarks");
    }
  };

  const handleShare = () => {
    navigator.clipboard
      .writeText(window.location.href)
      .then(() => toast.success("Capsule link copied!"))
      .catch(() => toast.error("Could not copy link"));
  };

  const handleTogglePrivacy = async () => {
    if (!capsule) return;
    const nextVisibility = capsule.visibility === "private" ? "public" : "private";
    const res = await fetch(`/api/capsules/${capsule.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ visibility: nextVisibility }),
    });
    if (res.ok) {
      const json = (await res.json()) as { capsule?: Capsule };
      if (json.capsule) setCapsule(json.capsule);
      toast.success(
        nextVisibility === "private"
          ? "Capsule archived as Private"
          : "Capsule set to Public"
      );
    }
  };

  const handleConfirmDelete = async () => {
    if (!capsule || deleting) return;
    setDeleting(true);
    setDeleteError(null);
    try {
      const res = await fetch(`/api/capsules/${capsule.id}`, { method: "DELETE" });
      if (res.ok) {
        setShowDeleteModal(false);
        toast.success("Capsule deleted");
        router.push("/profile");
      } else {
        setDeleteError("Failed to delete capsule. Please try again.");
      }
    } catch {
      setDeleteError("Network error while deleting capsule.");
    } finally {
      setDeleting(false);
    }
  };

  const handlePostComment = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!capsule || !commentText.trim()) return;
    const finalContent = replyingTo
      ? `@${replyingTo.authorName} ${commentText.trim()}`
      : commentText.trim();
    setPostingComment(true);
    try {
      const res = await fetch(`/api/capsules/${capsule.id}/comments`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ content: finalContent }),
      });
      if (res.status === 401) {
        router.push("/login");
        return;
      }
      if (res.ok) {
        const data = (await res.json()) as { comment: CapsuleComment };
        setComments((prev) => [data.comment, ...prev]);
        setCommentText("");
        setReplyingTo(null);
      }
    } finally {
      setPostingComment(false);
    }
  };

  if (loading) {
    return (
      <main className="min-h-screen bg-white dark:bg-neutral-950 pt-24 md:pl-24 px-4 flex justify-center">
        <div className="w-full max-w-3xl h-96 rounded-3xl bg-gray-100 dark:bg-neutral-900 animate-pulse" />
      </main>
    );
  }

  if (error || !capsule) {
    return (
      <main className="min-h-screen bg-white dark:bg-neutral-950 pt-28 md:pl-24 px-4 flex flex-col items-center text-center">
        <Lock className="w-12 h-12 text-gray-400 mb-3" />
        <h1 className="text-2xl font-bold text-gray-900 dark:text-white">
          {error || "Capsule not found"}
        </h1>
        <Link
          href="/feed"
          className="mt-6 inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-gray-900 dark:bg-white text-white dark:text-gray-900 text-sm font-semibold"
        >
          <ArrowLeft className="w-4 h-4" /> Back to Feed
        </Link>
      </main>
    );
  }

  const isLocked = new Date(capsule.unlockAt).getTime() > Date.now();
  const isOwner = Boolean(user && user.id === capsule.userId);

  return (
    <main className="min-h-screen overflow-x-hidden bg-[#F8F9FC] dark:bg-neutral-950 pt-20 md:pl-24 px-4 pb-24">
      <Toaster position="top-center" />
      <ConfettiBurst active={showConfetti} />

      {showEditModal && (
        <CreateCapsuleForm
          editCapsuleId={capsule.id}
          onUpdate={(updated) => setCapsule(updated)}
          onClose={() => setShowEditModal(false)}
        />
      )}

      <div className="max-w-3xl mx-auto space-y-6">
        <Link
          href="/feed"
          className="inline-flex items-center gap-2 text-sm font-medium text-gray-500 hover:text-gray-900 dark:text-neutral-400 dark:hover:text-white transition"
        >
          <ArrowLeft className="w-4 h-4" /> Back to Community Feed
        </Link>

        {/* Main Capsule Card */}
        <article className="bg-white/90 dark:bg-neutral-900/90 backdrop-blur-md rounded-3xl border border-gray-100 dark:border-neutral-800 shadow-lg overflow-hidden">
          {/* Cover */}
          <div className="relative h-72 sm:h-80 w-full bg-gradient-to-br from-violet-100 via-indigo-50 to-pink-100 dark:from-violet-950/60 dark:via-neutral-900 dark:to-fuchsia-950/50 overflow-hidden">
            {capsule.imageSrc && (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={capsule.imageSrc}
                alt={capsule.title}
                className={`w-full h-full object-cover transition-all duration-700 ${
                  isLocked || (!revealed && !isUnlockingAnim)
                    ? "blur-[24px] scale-[1.14] brightness-90"
                    : "blur-0 scale-100"
                }`}
              />
            )}

            {/* Badges */}
            <div className="absolute top-4 left-4 flex items-center gap-2 z-10">
              <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-white/90 dark:bg-neutral-900/90 text-xs font-semibold text-gray-800 dark:text-neutral-200 shadow-sm">
                {capsule.visibility === "public" ? (
                  <>
                    <Globe className="w-3.5 h-3.5 text-violet-600" /> Public
                  </>
                ) : (
                  <>
                    <Shield className="w-3.5 h-3.5 text-pink-600" /> Private
                  </>
                )}
              </span>
            </div>

            <div className="absolute top-4 right-4 z-10 bg-white/95 dark:bg-neutral-900/95 px-3 py-1 rounded-full shadow-sm">
              <span className={`text-xs font-semibold px-1.5 py-0.5 rounded-full ${capsule.mood.color}`}>
                {capsule.mood.emoji} {capsule.mood.name}
              </span>
            </div>

            {/* Locked Overlay */}
            {isLocked && (
              <div className="absolute inset-0 z-10 bg-gradient-to-b from-[#1e103c]/40 via-[#7657E8]/30 to-[#1e103c]/55 backdrop-blur-[12px] flex flex-col items-center justify-center text-white text-center overflow-hidden">
                <GlowingLockBadge className="w-full max-w-full" />
                <div className="mt-1 sm:mt-2 flex flex-col items-center gap-1 px-4">
                  <span className="px-3.5 py-1 rounded-full bg-[#111827]/50 backdrop-blur-md border border-white/20 text-[11px] sm:text-xs font-semibold text-white tracking-wide">
                    Time-Locked Until{" "}
                    {new Date(capsule.unlockAt).toLocaleDateString("en-US", {
                      month: "short",
                      day: "numeric",
                      year: "numeric",
                    })}
                  </span>
                  <p className="text-sm sm:text-base font-extrabold tabular-nums text-violet-100 drop-shadow">
                    {countdown}
                  </p>
                </div>
              </div>
            )}

            {/* Unlocked but Not Yet Revealed Overlay (Cinematic SVG Unlock Effect) */}
            {!isLocked && !revealed && (
              <div
                className={`absolute inset-0 z-10 flex flex-col items-center justify-center text-white text-center overflow-hidden transition-all duration-700 ${
                  isUnlockingAnim
                    ? "bg-transparent backdrop-blur-0 pointer-events-none"
                    : "bg-gradient-to-b from-[#1e103c]/35 via-[#7657E8]/30 to-[#1e103c]/45 backdrop-blur-[12px]"
                }`}
              >
                <GlowingLockBadge
                  className="w-full max-w-full"
                  canUnlock={true}
                  onUnlockStart={() => setIsUnlockingAnim(true)}
                  onUnlockComplete={() => {
                    setIsUnlockingAnim(false);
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
                    handleReveal();
                  }}
                />
                {!isUnlockingAnim && (
                  <span className="mt-1 sm:mt-2 px-4 py-1.5 rounded-full bg-[#7657E8]/90 backdrop-blur-md border border-white/30 text-xs font-semibold text-white tracking-wide shadow-[0_0_20px_rgba(118,87,232,0.65)] pointer-events-none animate-pulse">
                    Tap lock to unlock your memory
                  </span>
                )}
              </div>
            )}
          </div>

          {/* Body */}
          <div className="p-6 sm:p-8 space-y-5">
            <div className="flex items-center justify-between gap-4 flex-wrap">
              <div className="flex items-center gap-3">
                <ProfileAvatar src={capsule.creatorAvatar} size={40} />
                <div>
                  <p className="font-semibold text-gray-900 dark:text-white text-sm">
                    {capsule.creator}
                  </p>
                  <p className="text-xs text-gray-400">
                    Sealed on{" "}
                    {new Date(capsule.createdAt).toLocaleDateString("en-US", {
                      month: "short",
                      day: "numeric",
                      year: "numeric",
                    })}
                  </p>
                </div>
              </div>

              <span className="text-xs font-semibold px-3 py-1 rounded-full bg-violet-50 dark:bg-violet-950/60 text-violet-700 dark:text-violet-300">
                {isLocked ? `Opening in ${countdown}` : "Unlocked"}
              </span>
            </div>

            <h1 className="text-2xl sm:text-3xl font-extrabold text-gray-900 dark:text-white">
              {capsule.title}
            </h1>

            {/* Message Content & Multi-Image Gallery */}
            <AnimatePresence mode="wait">
              {!isLocked && revealed ? (
                <motion.div
                  key="revealed"
                  initial={{ opacity: 0, y: 16, scale: 0.98 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  transition={{ duration: 0.45 }}
                  className="space-y-4"
                >
                  <div className="p-5 sm:p-6 rounded-2xl bg-gradient-to-br from-violet-50/70 to-indigo-50/40 dark:from-neutral-800/80 dark:to-neutral-800/40 border border-violet-100 dark:border-neutral-700 space-y-2.5">
                    <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-[#F1EDFF] dark:bg-violet-950/70 text-[#7657E8] dark:text-violet-300 text-[11px] font-bold">
                      <Sparkles className="w-3 h-3" /> A Memory from Your Past
                    </span>
                    <p className="text-gray-800 dark:text-neutral-200 leading-relaxed whitespace-pre-wrap text-base">
                      {capsule.content}
                    </p>
                    {capsule.content && <TranslateButton text={capsule.content} />}
                  </div>
                  {capsule.images && capsule.images.length > 0 && (
                    <CapsuleImages
                      images={capsule.images}
                      imageSize={capsule.imageSize}
                      alt={capsule.title}
                    />
                  )}
                </motion.div>
              ) : isLocked ? (
                <div className="p-5 rounded-2xl bg-gray-50 dark:bg-neutral-800/60 border border-gray-100 dark:border-neutral-800 text-center text-sm text-gray-500 dark:text-neutral-400">
                  The message inside is securely locked on Cloudflare D1 until the
                  countdown reaches zero.
                </div>
              ) : null}
            </AnimatePresence>

            {/* Owner Controls (Edit if locked, Archive Private/Public if unlocked, Delete) */}
            {isOwner && (
              <div className="flex flex-wrap items-center gap-2 pt-2">
                {isLocked ? (
                  <button
                    type="button"
                    onClick={() => setShowEditModal(true)}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#F1EDFF] text-[#7657E8] hover:bg-[#E5DDFF] text-xs font-semibold transition"
                  >
                    <Pencil className="w-3.5 h-3.5" /> Edit Capsule
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={handleTogglePrivacy}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-gray-100 dark:bg-neutral-800 text-gray-700 dark:text-neutral-200 hover:bg-gray-200 text-xs font-semibold transition"
                  >
                    {capsule.visibility === "private" ? (
                      <>
                        <Globe className="w-3.5 h-3.5" /> Make Public
                      </>
                    ) : (
                      <>
                        <Shield className="w-3.5 h-3.5" /> Archive as Private
                      </>
                    )}
                  </button>
                )}

                <button
                  type="button"
                  onClick={() => {
                    setDeleteError(null);
                    setShowDeleteModal(true);
                  }}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-rose-50 dark:bg-rose-950/40 text-rose-600 hover:bg-rose-100 text-xs font-semibold transition"
                >
                  <Trash2 className="w-3.5 h-3.5" /> Delete Capsule
                </button>
              </div>
            )}

            <ConfirmationModal
              isOpen={showDeleteModal}
              loading={deleting}
              error={deleteError}
              onCancel={() => setShowDeleteModal(false)}
              onConfirm={handleConfirmDelete}
            />

            {/* Action Bar */}
            <div className="flex items-center justify-between pt-4 border-t border-gray-100 dark:border-neutral-800">
              <div className="flex items-center gap-5">
                <button
                  type="button"
                  onClick={handleLike}
                  className={`inline-flex items-center gap-1.5 text-sm font-semibold transition ${
                    capsule.liked
                      ? "text-rose-500"
                      : "text-gray-500 hover:text-rose-500 dark:text-neutral-400"
                  }`}
                >
                  <Heart
                    className="w-5 h-5"
                    fill={capsule.liked ? "currentColor" : "none"}
                  />
                  <span>{capsule.likesCount}</span>
                </button>

                <span className="inline-flex items-center gap-1.5 text-sm text-gray-500 dark:text-neutral-400">
                  <MessageCircle className="w-5 h-5" />
                  <span>{comments.length}</span>
                </span>

                <span className="inline-flex items-center gap-1.5 text-sm text-gray-500 dark:text-neutral-400">
                  <Eye className="w-5 h-5" />
                  <span>{formatViews(capsule.views)}</span>
                </span>
              </div>

              <div className="flex items-center gap-3">
                <button
                  type="button"
                  onClick={handleBookmark}
                  className={`p-2 rounded-xl border transition ${
                    capsule.bookmarked
                      ? "border-violet-200 bg-violet-50 text-violet-600 dark:border-violet-800 dark:bg-violet-950/60"
                      : "border-gray-200 dark:border-neutral-700 text-gray-500 hover:text-gray-900 dark:text-neutral-400"
                  }`}
                  aria-label="Bookmark"
                >
                  <Bookmark
                    className="w-4 h-4"
                    fill={capsule.bookmarked ? "currentColor" : "none"}
                  />
                </button>

                <button
                  type="button"
                  onClick={handleShare}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-gray-200 dark:border-neutral-700 text-xs font-semibold text-gray-700 dark:text-neutral-200 hover:bg-gray-50 dark:hover:bg-neutral-800 transition"
                >
                  <Share2 className="w-4 h-4" /> Share
                </button>
              </div>
            </div>
          </div>
        </article>

        {/* Comments Section */}
        <section className="bg-white/90 dark:bg-neutral-900/90 backdrop-blur-md rounded-3xl border border-gray-100 dark:border-neutral-800 shadow-sm p-6 sm:p-8 space-y-5">
          <h2 className="text-lg font-bold text-gray-900 dark:text-white">
            Comments ({comments.length})
          </h2>

          {replyingTo && (
            <div className="flex items-center justify-between gap-2 px-3.5 py-2 rounded-xl bg-[#F1EDFF] dark:bg-violet-950/60 text-xs">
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

          <form onSubmit={handlePostComment} className="flex gap-2">
            <input
              type="text"
              value={commentText}
              onChange={(e) => setCommentText(e.target.value)}
              placeholder={
                replyingTo
                  ? `Reply to ${replyingTo.authorName}...`
                  : "Leave a note for this capsule..."
              }
              className="flex-1 px-4 py-2.5 rounded-xl border border-gray-200 dark:border-neutral-700 bg-gray-50 dark:bg-neutral-800 text-sm text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-[#7657E8]/30"
            />
            <button
              type="submit"
              disabled={postingComment || !commentText.trim()}
              className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-[#7657E8] hover:bg-[#6546D6] text-white text-sm font-semibold disabled:opacity-50 transition"
            >
              <Send className="w-4 h-4" /> Post
            </button>
          </form>

          {comments.length === 0 ? (
            <p className="text-sm text-gray-400 text-center py-6">
              No comments yet. Be the first to say something!
            </p>
          ) : (
            <div className="space-y-2.5">
              {comments.map((cm) => (
                <SwipeableCommentItem
                  key={cm.id}
                  comment={cm}
                  onReply={(target) => setReplyingTo(target)}
                />
              ))}
            </div>
          )}
        </section>
      </div>
    </main>
  );
}
