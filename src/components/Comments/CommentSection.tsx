"use client";

import React, { useState, useMemo, useEffect } from "react";
import toast from "react-hot-toast";
import type { CapsuleComment } from "@/types";
import { useAuth } from "@/context/AuthContext";
import ConfirmationModal from "@/components/ConfirmationModal";
import CommentThread from "./CommentThread";
import ReplyComposer, { type ReplyTarget } from "./ReplyComposer";

interface CommentSectionProps {
  capsuleId: string;
  capsuleOwnerId?: string;
  comments: CapsuleComment[];
  onCommentsChange: (next: CapsuleComment[]) => void;
  compact?: boolean;
}

const LIKES_STORAGE_KEY = "mc_comment_likes_v1";

export default function CommentSection({
  capsuleId,
  capsuleOwnerId,
  comments,
  onCommentsChange,
  compact = false,
}: CommentSectionProps) {
  const { user } = useAuth();
  const [text, setText] = useState("");
  const [replyTarget, setReplyTarget] = useState<ReplyTarget | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const [likedMap, setLikedMap] = useState<Record<string, boolean>>({});
  const [likesCountMap, setLikesCountMap] = useState<Record<string, number>>({});

  const [deleteTarget, setDeleteTarget] = useState<CapsuleComment | null>(null);
  const [deleting, setDeleting] = useState(false);
  const [deleteError, setDeleteError] = useState<string | null>(null);

  // Hydrate optimistic comment likes from localStorage
  useEffect(() => {
    try {
      const raw = localStorage.getItem(LIKES_STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as Record<string, boolean>;
        setLikedMap(parsed);
        const counts: Record<string, number> = {};
        Object.keys(parsed).forEach((k) => {
          if (parsed[k]) counts[k] = 1;
        });
        setLikesCountMap(counts);
      }
    } catch {
      // ignore
    }
  }, []);

  const handleToggleLike = (commentId: string) => {
    setLikedMap((prev) => {
      const nextLiked = !prev[commentId];
      const nextMap = { ...prev, [commentId]: nextLiked };
      try {
        localStorage.setItem(LIKES_STORAGE_KEY, JSON.stringify(nextMap));
      } catch {
        // ignore
      }
      setLikesCountMap((cPrev) => ({
        ...cPrev,
        [commentId]: Math.max(0, (cPrev[commentId] ?? 0) + (nextLiked ? 1 : -1)),
      }));
      return nextMap;
    });
  };

  // Group flat comments into parent threads + nested replies
  const threads = useMemo(() => {
    const byId = new Map<string, CapsuleComment>();
    comments.forEach((c) => byId.set(c.id, c));

    const parents: CapsuleComment[] = [];
    const repliesByParent = new Map<string, CapsuleComment[]>();

    // Process oldest-first for replies so threads read top-to-bottom naturally
    const chronological = [...comments].reverse();

    chronological.forEach((c) => {
      if (c.parentId && byId.has(c.parentId)) {
        const list = repliesByParent.get(c.parentId) || [];
        list.push(c);
        repliesByParent.set(c.parentId, list);
      } else {
        parents.push(c);
      }
    });

    // Show newest parent comments first
    return parents.reverse().map((parent) => ({
      parent,
      replies: repliesByParent.get(parent.id) || [],
    }));
  }, [comments]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!text.trim() || submitting) return;
    if (!user) {
      window.location.href = "/login";
      return;
    }

    const content = replyTarget
      ? `@${replyTarget.authorName} ${text.trim()}`
      : text.trim();

    setSubmitting(true);
    try {
      const res = await fetch(`/api/capsules/${capsuleId}/comments`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          content,
          parentId: replyTarget ? replyTarget.rootParentId : null,
        }),
      });
      if (res.status === 401) {
        window.location.href = "/login";
        return;
      }
      if (res.ok) {
        const data = (await res.json()) as { comment: CapsuleComment };
        onCommentsChange([data.comment, ...comments]);
        setText("");
        setReplyTarget(null);
      } else {
        toast.error("Failed to post comment");
      }
    } catch {
      toast.error("Network error while posting comment");
    } finally {
      setSubmitting(false);
    }
  };

  const handleConfirmDelete = async () => {
    if (!deleteTarget || deleting) return;
    setDeleting(true);
    setDeleteError(null);
    try {
      const res = await fetch(
        `/api/capsules/${capsuleId}/comments?commentId=${encodeURIComponent(
          deleteTarget.id
        )}`,
        { method: "DELETE" }
      );
      if (res.ok) {
        onCommentsChange(
          comments.filter(
            (c) => c.id !== deleteTarget.id && c.parentId !== deleteTarget.id
          )
        );
        setDeleteTarget(null);
        toast.success("Comment deleted");
      } else {
        setDeleteError("Could not delete comment. Please try again.");
      }
    } catch {
      setDeleteError("Network error while deleting comment.");
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div className={compact ? "space-y-2.5" : "space-y-4"}>
      <ReplyComposer
        value={text}
        onChange={setText}
        onSubmit={handleSubmit}
        submitting={submitting}
        replyTarget={replyTarget}
        onCancelReply={() => setReplyTarget(null)}
      />

      {threads.length === 0 ? (
        <p className="text-xs text-[#8A8A94] dark:text-neutral-500 text-center py-2">
          No comments yet. Be the first to share a thought!
        </p>
      ) : (
        <div
          className={`divide-y divide-[#F1EDFF]/60 dark:divide-neutral-800/50 ${
            compact ? "max-h-72 overflow-y-auto pr-1" : ""
          }`}
        >
          {threads.map(({ parent, replies }) => (
            <div key={parent.id} className="py-1 first:pt-0">
              <CommentThread
                parent={parent}
                replies={replies}
                currentUserId={user?.id}
                capsuleOwnerId={capsuleOwnerId}
                likedMap={likedMap}
                likesCountMap={likesCountMap}
                onToggleLike={handleToggleLike}
                onReply={(target, rootParentId) =>
                  setReplyTarget({
                    commentId: target.id,
                    rootParentId,
                    authorName: target.authorName,
                  })
                }
                onRequestDelete={(c) => {
                  setDeleteError(null);
                  setDeleteTarget(c);
                }}
                defaultExpanded={Boolean(
                  replyTarget && replyTarget.rootParentId === parent.id
                )}
              />
            </div>
          ))}
        </div>
      )}

      <ConfirmationModal
        isOpen={Boolean(deleteTarget)}
        title="Delete this Comment?"
        description="Are you sure you want to permanently delete this comment? This action cannot be undone."
        confirmLabel="Delete Comment"
        loading={deleting}
        error={deleteError}
        onCancel={() => {
          if (!deleting) {
            setDeleteTarget(null);
            setDeleteError(null);
          }
        }}
        onConfirm={handleConfirmDelete}
      />
    </div>
  );
}
