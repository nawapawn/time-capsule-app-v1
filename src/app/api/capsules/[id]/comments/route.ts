// src/app/api/capsules/[id]/comments/route.ts
import { NextResponse } from "next/server";
import { z } from "zod";
import { getDB } from "@/lib/db";
import { getCurrentUser } from "@/lib/auth";
import type { CapsuleComment } from "@/types";

const commentSchema = z.object({
  content: z.string().trim().min(1, "Comment cannot be empty").max(1000),
});

interface CommentRow {
  id: string;
  capsule_id: string;
  user_id: string;
  content: string;
  created_at: string;
  author_name: string;
  author_avatar: string;
}

export async function GET(
  _request: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await context.params;
    const db = await getDB();

    const result = await db
      .prepare(
        `SELECT
           cm.id,
           cm.capsule_id,
           cm.user_id,
           cm.content,
           cm.created_at,
           u.name AS author_name,
           u.avatar_url AS author_avatar
         FROM comments cm
         JOIN users u ON u.id = cm.user_id
         WHERE cm.capsule_id = ?
         ORDER BY cm.created_at DESC`
      )
      .bind(id)
      .all<CommentRow>();

    const comments: CapsuleComment[] = (result.results || []).map(
      (row: CommentRow) => ({
      id: row.id,
      capsuleId: row.capsule_id,
      userId: row.user_id,
      authorName: row.author_name,
      authorAvatar: row.author_avatar,
      content: row.content,
      createdAt: row.created_at,
    }));

    return NextResponse.json({ comments });
  } catch (error) {
    console.error("GET /api/capsules/[id]/comments error:", error);
    return NextResponse.json(
      { error: "Failed to load comments" },
      { status: 500 }
    );
  }
}

export async function POST(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const user = await getCurrentUser();
    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { id: capsuleId } = await context.params;
    const body = await request.json();
    const parsed = commentSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Invalid comment" },
        { status: 400 }
      );
    }

    const db = await getDB();
    const capsule = await db
      .prepare(`SELECT id, user_id, title FROM capsules WHERE id = ? LIMIT 1`)
      .bind(capsuleId)
      .first<{ id: string; user_id: string; title: string }>();

    if (!capsule) {
      return NextResponse.json({ error: "Capsule not found" }, { status: 404 });
    }

    const commentId = crypto.randomUUID();
    await db
      .prepare(
        `INSERT INTO comments (id, capsule_id, user_id, content) VALUES (?, ?, ?, ?)`
      )
      .bind(commentId, capsuleId, user.id, parsed.data.content)
      .run();

    // Notify capsule owner if someone else commented
    if (capsule.user_id !== user.id) {
      await db
        .prepare(
          `INSERT INTO notifications (id, user_id, title, description, href)
           VALUES (?, ?, ?, ?, ?)`
        )
        .bind(
          crypto.randomUUID(),
          capsule.user_id,
          "New Comment",
          `${user.name} commented on "${capsule.title}"`,
          `/capsule/${capsuleId}`
        )
        .run();
    }

    const comment: CapsuleComment = {
      id: commentId,
      capsuleId,
      userId: user.id,
      authorName: user.name,
      authorAvatar: user.avatarUrl,
      content: parsed.data.content,
      createdAt: new Date().toISOString(),
    };

    return NextResponse.json({ comment }, { status: 201 });
  } catch (error) {
    console.error("POST /api/capsules/[id]/comments error:", error);
    return NextResponse.json(
      { error: "Failed to post comment" },
      { status: 500 }
    );
  }
}
