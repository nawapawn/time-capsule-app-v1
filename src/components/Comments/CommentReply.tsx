"use client";

import React from "react";
import type { CapsuleComment } from "@/types";
import CommentItem from "./CommentItem";

interface CommentReplyProps {
  reply: CapsuleComment;
  isOwnComment: boolean;
  canDelete: boolean;
  liked: boolean;
  likesCount: number;
  onToggleLike: () => void;
  onReply: (comment: CapsuleComment) => void;
  onRequestDelete: (comment: CapsuleComment) => void;
}

export default function CommentReply({
  reply,
  isOwnComment,
  canDelete,
  liked,
  likesCount,
  onToggleLike,
  onReply,
  onRequestDelete,
}: CommentReplyProps) {
  return (
    <div className="pl-11">
      <CommentItem
        comment={reply}
        isReply
        isOwnComment={isOwnComment}
        canDelete={canDelete}
        liked={liked}
        likesCount={likesCount}
        onToggleLike={onToggleLike}
        onReply={onReply}
        onRequestDelete={onRequestDelete}
      />
    </div>
  );
}
