// src/lib/capsuleMapper.ts
import { getMoodByName, type Capsule, type ImageSizeOption } from "@/types";

export interface CapsuleRow {
  id: string;
  user_id: string;
  title: string;
  content: string;
  description: string;
  image_url: string;
  image_urls?: string;
  image_size?: string;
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

function parseImages(imageUrlsRaw?: string, fallbackSingle?: string): string[] {
  if (imageUrlsRaw) {
    try {
      const parsed = JSON.parse(imageUrlsRaw);
      if (Array.isArray(parsed)) {
        const clean = parsed.filter(
          (v): v is string => typeof v === "string" && v.trim().length > 0
        );
        if (clean.length > 0) return clean;
      }
    } catch {
      // ignore invalid json
    }
  }
  return fallbackSingle && fallbackSingle.trim().length > 0
    ? [fallbackSingle]
    : [];
}

function parseImageSize(size?: string): ImageSizeOption {
  if (
    size === "1:1" ||
    size === "4:5" ||
    size === "3:4" ||
    size === "1.91:1" ||
    size === "9:16"
  ) {
    return size;
  }
  if (size === "large") return "1.91:1";
  if (size === "medium") return "4:5";
  return "1:1";
}

export function mapCapsuleRow(row: CapsuleRow): Capsule {
  return buildCapsule(row, false);
}

export function mapCapsuleRowForEdit(row: CapsuleRow): Capsule {
  return buildCapsule(row, true);
}

function buildCapsule(row: CapsuleRow, includeLockedContent: boolean): Capsule {
  const unlockTime = new Date(row.unlock_at).getTime();
  const isLocked = Number.isFinite(unlockTime) && unlockTime > Date.now();
  const images = parseImages(row.image_urls, row.image_url);

  return {
    id: row.id,
    userId: row.user_id,
    title: row.title,
    content: isLocked && !includeLockedContent ? null : row.content,
    description: row.description || undefined,
    creator: row.creator_name || "Explorer",
    creatorAvatar: row.creator_avatar || "",
    imageSrc: images[0] || undefined,
    images,
    imageSize: parseImageSize(row.image_size),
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
