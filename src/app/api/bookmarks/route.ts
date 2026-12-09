// src/app/api/bookmarks/route.ts
import { NextResponse } from "next/server";
import { z } from "zod";
import { getDB } from "@/lib/db";
import { getCurrentUser } from "@/lib/auth";
import { mapCapsuleRow, type CapsuleRow } from "@/lib/capsuleMapper";

const toggleSchema = z.object({
  capsuleId: z.string().min(1),
});

export async function GET() {
  try {
    const user = await getCurrentUser();
    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const db = await getDB();
    const result = await db
      .prepare(
        `SELECT
           c.*,
           u.name AS creator_name,
           u.avatar_url AS creator_avatar,
           1 AS is_bookmarked,
           CASE WHEN l.capsule_id IS NOT NULL THEN 1 ELSE 0 END AS is_liked,
           (SELECT COUNT(*) FROM likes lk WHERE lk.capsule_id = c.id) AS like_count,
           (SELECT COUNT(*) FROM comments cm WHERE cm.capsule_id = c.id) AS comment_count
         FROM bookmarks b
         JOIN capsules c ON c.id = b.capsule_id
         JOIN users u ON u.id = c.user_id
         LEFT JOIN likes l ON l.capsule_id = c.id AND l.user_id = ?
         WHERE b.user_id = ?
           AND (c.visibility = 'public' OR c.user_id = ?)
         ORDER BY b.created_at DESC`
      )
      .bind(user.id, user.id, user.id)
      .all<CapsuleRow>();

    const data = (result.results || []).map(mapCapsuleRow);
    return NextResponse.json({ data });
  } catch (error) {
    console.error("GET /api/bookmarks error:", error);
    return NextResponse.json(
      { error: "Failed to load saved capsules" },
      { status: 500 }
    );
  }
}

export async function POST(request: Request) {
  try {
    const user = await getCurrentUser();
    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const body = await request.json();
    const parsed = toggleSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: "Invalid capsuleId" }, { status: 400 });
    }

    const { capsuleId } = parsed.data;
    const db = await getDB();

    const existing = await db
      .prepare(
        `SELECT 1 AS found FROM bookmarks WHERE user_id = ? AND capsule_id = ? LIMIT 1`
      )
      .bind(user.id, capsuleId)
      .first<{ found: number }>();

    if (existing) {
      await db
        .prepare(`DELETE FROM bookmarks WHERE user_id = ? AND capsule_id = ?`)
        .bind(user.id, capsuleId)
        .run();
      return NextResponse.json({ bookmarked: false });
    }

    await db
      .prepare(`INSERT INTO bookmarks (user_id, capsule_id) VALUES (?, ?)`)
      .bind(user.id, capsuleId)
      .run();

    return NextResponse.json({ bookmarked: true });
  } catch (error) {
    console.error("POST /api/bookmarks error:", error);
    return NextResponse.json(
      { error: "Failed to toggle bookmark" },
      { status: 500 }
    );
  }
}
