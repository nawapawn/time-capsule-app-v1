// src/app/api/users/[id]/route.ts
import { NextResponse } from "next/server";
import { getDB } from "@/lib/db";
import { getCurrentUser } from "@/lib/auth";
import { getMoodByName, type Capsule, type ImageSizeOption } from "@/types";

interface UserRow {
  id: string;
  name: string;
  tagline: string;
  avatar_url: string;
  created_at: string;
}

interface CapsuleRow {
  id: string;
  user_id: string;
  title: string;
  content: string;
  description: string;
  image_url: string;
  image_urls: string | null;
  image_size: string | null;
  mood: string;
  visibility: "private" | "public";
  unlock_at: string;
  views: number;
  created_at: string;
  likes_count: number;
  comment_count: number;
  liked_by_me: number;
  bookmarked_by_me: number;
}

function parseImages(imageUrlsRaw: string | null, fallbackUrl: string): string[] {
  if (imageUrlsRaw) {
    try {
      const parsed = JSON.parse(imageUrlsRaw);
      if (Array.isArray(parsed)) {
        const valid = parsed.filter((u): u is string => typeof u === "string" && u.length > 0);
        if (valid.length > 0) return valid;
      }
    } catch {
      // ignore
    }
  }
  return fallbackUrl ? [fallbackUrl] : [];
}

function parseImageSize(raw: string | null): ImageSizeOption {
  const allowed: ImageSizeOption[] = ["1:1", "4:5", "3:4", "1.91:1", "9:16"];
  if (raw && allowed.includes(raw as ImageSizeOption)) {
    return raw as ImageSizeOption;
  }
  return "4:5";
}

export async function GET(
  _request: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const { id: targetUserId } = await context.params;
    const db = await getDB();
    const viewer = await getCurrentUser();
    const viewerId = viewer?.id || "__anonymous__";

    const profileRow = await db
      .prepare(
        `SELECT id, name, tagline, avatar_url, created_at
         FROM users
         WHERE id = ?
         LIMIT 1`
      )
      .bind(targetUserId)
      .first<UserRow>();

    if (!profileRow) {
      return NextResponse.json({ error: "User not found" }, { status: 404 });
    }

    const capsulesRes = await db
      .prepare(
        `SELECT
           c.id,
           c.user_id,
           c.title,
           c.content,
           c.description,
           c.image_url,
           c.image_urls,
           c.image_size,
           c.mood,
           c.visibility,
           c.unlock_at,
           c.views,
           c.created_at,
           (SELECT COUNT(*) FROM likes l WHERE l.capsule_id = c.id) AS likes_count,
           (SELECT COUNT(*) FROM comments cm WHERE cm.capsule_id = c.id) AS comment_count,
           (SELECT COUNT(*) FROM likes l WHERE l.capsule_id = c.id AND l.user_id = ?) AS liked_by_me,
           (SELECT COUNT(*) FROM bookmarks b WHERE b.capsule_id = c.id AND b.user_id = ?) AS bookmarked_by_me
         FROM capsules c
         WHERE c.user_id = ? AND c.visibility = 'public'
         ORDER BY c.created_at DESC`
      )
      .bind(viewerId, viewerId, targetUserId)
      .all<CapsuleRow>();

    const now = Date.now();
    let lockedCount = 0;
    let unlockedCount = 0;
    let totalViews = 0;

    const capsules: Capsule[] = (capsulesRes.results || []).map((row) => {
      const isLocked = new Date(row.unlock_at).getTime() > now;
      if (isLocked) lockedCount += 1;
      else unlockedCount += 1;
      totalViews += Number(row.views || 0);

      const images = parseImages(row.image_urls, row.image_url);
      return {
        id: row.id,
        userId: row.user_id,
        title: row.title,
        content: isLocked ? null : row.content,
        description: row.description || "",
        creator: profileRow.name,
        creatorAvatar: profileRow.avatar_url || "",
        imageSrc: images[0] || "",
        images,
        imageSize: parseImageSize(row.image_size),
        mood: getMoodByName(row.mood),
        unlockAt: row.unlock_at,
        visibility: row.visibility,
        views: Number(row.views || 0),
        likesCount: Number(row.likes_count || 0),
        liked: Number(row.liked_by_me || 0) > 0,
        bookmarked: Number(row.bookmarked_by_me || 0) > 0,
        isLocked,
        commentCount: Number(row.comment_count || 0),
        createdAt: row.created_at,
      };
    });

    return NextResponse.json({
      profile: {
        id: profileRow.id,
        name: profileRow.name,
        tagline: profileRow.tagline || "Exploring memories through time & space",
        avatarUrl: profileRow.avatar_url || "",
        createdAt: profileRow.created_at,
      },
      stats: {
        totalCapsules: capsules.length,
        lockedCount,
        unlockedCount,
        totalViews,
      },
      capsules,
    });
  } catch (error) {
    console.error("GET /api/users/[id] error:", error);
    return NextResponse.json(
      { error: "Failed to load user profile" },
      { status: 500 }
    );
  }
}
