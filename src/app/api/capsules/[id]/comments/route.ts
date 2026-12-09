// src/app/api/capsules/[id]/comments/route.ts
import { NextResponse } from "next/server";
import { z } from "zod";
import { getDB } from "@/lib/db";
import { getCurrentUser } from "@/lib/auth";
import type { CapsuleComment } from "@/types";

const commentSchema = z.object({
  content: z.string().trim().min(1, "Comment cannot be empty").max(1000),
  parentId: z.string().optional().nullable(),
});

const REPLY_PREFIX_RE = /^\[\[reply:([^\]]+)\]\]\s*/;

function encodeReplyContent(content: string, parentId?: string | null): string {
  if (!parentId) return content;
  return `[[reply:${parentId}]] ${content}`;
}

function decodeReplyContent(raw: string): { content: string; parentId: string | null } {
  const match = raw.match(REPLY_PREFIX_RE);
  if (!match) return { content: raw, parentId: null };
  return {
    parentId: match[1],
    content: raw.slice(match[0].length),
  };
}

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
      (row: CommentRow) => {
        const decoded = decodeReplyContent(row.content);
        return {
          id: row.id,
          capsuleId: row.capsule_id,
          userId: row.user_id,
          authorName: row.author_name,
          authorAvatar: row.author_avatar,
          content: decoded.content,
          parentId: decoded.parentId,
          createdAt: row.created_at,
        };
      }
    );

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
    const storedContent = encodeReplyContent(parsed.data.content, parsed.data.parentId);
    await db
      .prepare(
        `INSERT INTO comments (id, capsule_id, user_id, content) VALUES (?, ?, ?, ?)`
      )
      .bind(commentId, capsuleId, user.id, storedContent)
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
      parentId: parsed.data.parentId ?? null,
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

export async function DELETE(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const user = await getCurrentUser();
    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { id: capsuleId } = await context.params;
    const { searchParams } = new URL(request.url);
    const commentId = searchParams.get("commentId");
    if (!commentId) {
      return NextResponse.json({ error: "Missing commentId" }, { status: 400 });
    }

    const db = await getDB();
    const existing = await db
      .prepare(`SELECT id, user_id FROM comments WHERE id = ? AND capsule_id = ? LIMIT 1`)
      .bind(commentId, capsuleId)
      .first<{ id: string; user_id: string }>();

    if (!existing) {
      return NextResponse.json({ error: "Comment not found" }, { status: 404 });
    }

    if (existing.user_id !== user.id) {
      const capsule = await db
        .prepare(`SELECT user_id FROM capsules WHERE id = ? LIMIT 1`)
        .bind(capsuleId)
        .first<{ user_id: string }>();
      if (!capsule || capsule.user_id !== user.id) {
        return NextResponse.json({ error: "Forbidden" }, { status: 403 });
      }
    }

    await db
      .prepare(`DELETE FROM comments WHERE id = ? AND capsule_id = ?`)
      .bind(commentId, capsuleId)
      .run();

    return NextResponse.json({ deleted: true, commentId });
  } catch (error) {
    console.error("DELETE /api/capsules/[id]/comments error:", error);
    return NextResponse.json(
      { error: "Failed to delete comment" },
      { status: 500 }
    );
  }
}
