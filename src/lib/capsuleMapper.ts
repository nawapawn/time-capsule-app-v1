// src/lib/capsuleMapper.ts
import { getMoodByName, type Capsule } from "@/types";

export interface CapsuleRow {
  id: string;
  user_id: string;
  title: string;
  content: string;
  description: string;
  image_url: string;
  mood: string;
  visibility: "private" | "public";
  unlock_at: string;
  views: number;
  created_at: string;
  creator_name: string;
  creator_avatar: string;
  is_bookmarked?: number;
  is_liked?: number;
  like_count?: number;
  comment_count?: number;
}

export function mapCapsuleRow(row: CapsuleRow): Capsule {
  const unlockTime = new Date(row.unlock_at).getTime();
  const isLocked = Number.isFinite(unlockTime) && unlockTime > Date.now();

  return {
    id: row.id,
    userId: row.user_id,
    title: row.title,
    content: isLocked ? null : row.content,
    description: row.description || undefined,
    creator: row.creator_name || "Explorer",
    creatorAvatar: row.creator_avatar || "",
    imageSrc: row.image_url || undefined,
    mood: getMoodByName(row.mood),
    unlockAt: row.unlock_at,
    visibility: row.visibility,
    views: row.views ?? 0,
    likesCount: row.like_count ?? 0,
    liked: Boolean(row.is_liked),
    bookmarked: Boolean(row.is_bookmarked),
    isLocked,
    commentCount: row.comment_count ?? 0,
    createdAt: row.created_at,
  };
}
