"use client";

import React, { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import type { CapsuleComment } from "@/types";
import { IOS_EASE } from "@/lib/motion";
import CommentItem from "./CommentItem";
import CommentReply from "./CommentReply";

interface CommentThreadProps {
  parent: CapsuleComment;
  replies: CapsuleComment[];
  currentUserId?: string;
  capsuleOwnerId?: string;
  likedMap: Record<string, boolean>;
  likesCountMap: Record<string, number>;
  onToggleLike: (commentId: string) => void;
  onReply: (target: CapsuleComment, rootParentId: string) => void;
  onRequestDelete: (comment: CapsuleComment) => void;
  defaultExpanded?: boolean;
}

const REPLIES_PAGE_SIZE = 4;

export default function CommentThread({
  parent,
  replies,
  currentUserId,
  capsuleOwnerId,
  likedMap,
  likesCountMap,
  onToggleLike,
  onReply,
  onRequestDelete,
  defaultExpanded = false,
}: CommentThreadProps) {
  const [expanded, setExpanded] = useState(defaultExpanded);
  const [visibleCount, setVisibleCount] = useState(REPLIES_PAGE_SIZE);

  const visibleReplies = replies.slice(0, visibleCount);
  const remainingCount = Math.max(0, replies.length - visibleCount);

  return (
    <div className="space-y-0.5">
      <CommentItem
        comment={parent}
        isOwnComment={Boolean(currentUserId && currentUserId === parent.userId)}
        canDelete={Boolean(
          currentUserId &&
            (currentUserId === parent.userId || currentUserId === capsuleOwnerId)
        )}
        liked={Boolean(likedMap[parent.id])}
        likesCount={likesCountMap[parent.id] ?? parent.likesCount ?? 0}
        onToggleLike={() => onToggleLike(parent.id)}
        onReply={(c) => onReply(c, parent.id)}
        onRequestDelete={onRequestDelete}
      />

      {replies.length > 0 && (
        <div>
          {!expanded && (
            <button
              type="button"
              onClick={() => {
                setExpanded(true);
                setVisibleCount(REPLIES_PAGE_SIZE);
              }}
              className="ml-11 mt-0.5 mb-1 inline-flex items-center gap-2.5 text-xs font-semibold text-[#8A8A94] dark:text-neutral-400 hover:text-[#7657E8] dark:hover:text-violet-400 transition-colors cursor-pointer"
            >
              <span className="w-6 h-[1px] bg-[#D1CFD9] dark:bg-neutral-700" />
              <span>View replies ({replies.length})</span>
            </button>
          )}

          <AnimatePresence initial={false}>
            {expanded && (
              <motion.div
                key="replies-list"
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: "auto" }}
                exit={{ opacity: 0, height: 0 }}
                transition={{ duration: 0.24, ease: IOS_EASE }}
                className="overflow-hidden"
              >
                <div className="space-y-0.5">
                  {visibleReplies.map((reply) => (
                    <CommentReply
                      key={reply.id}
                      reply={reply}
                      isOwnComment={Boolean(
                        currentUserId && currentUserId === reply.userId
                      )}
                      canDelete={Boolean(
                        currentUserId &&
                          (currentUserId === reply.userId ||
                            currentUserId === capsuleOwnerId)
                      )}
                      liked={Boolean(likedMap[reply.id])}
                      likesCount={likesCountMap[reply.id] ?? reply.likesCount ?? 0}
                      onToggleLike={() => onToggleLike(reply.id)}
                      onReply={(c) => onReply(c, parent.id)}
                      onRequestDelete={onRequestDelete}
                    />
                  ))}
                </div>

                <div className="ml-11 mt-1 mb-1.5 flex items-center gap-4">
                  {remainingCount > 0 && (
                    <button
                      type="button"
                      onClick={() => setVisibleCount((c) => c + REPLIES_PAGE_SIZE)}
                      className="inline-flex items-center gap-2.5 text-xs font-semibold text-[#8A8A94] dark:text-neutral-400 hover:text-[#7657E8] dark:hover:text-violet-400 transition-colors cursor-pointer"
                    >
                      <span className="w-6 h-[1px] bg-[#D1CFD9] dark:bg-neutral-700" />
                      <span>View more replies ({remainingCount})</span>
                    </button>
                  )}

                  <button
                    type="button"
                    onClick={() => setExpanded(false)}
                    className="inline-flex items-center gap-2.5 text-xs font-semibold text-[#8A8A94] dark:text-neutral-400 hover:text-[#111827] dark:hover:text-neutral-200 transition-colors cursor-pointer"
                  >
                    <span className="w-6 h-[1px] bg-[#D1CFD9] dark:bg-neutral-700" />
                    <span>Hide replies</span>
                  </button>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      )}
    </div>
  );
}
