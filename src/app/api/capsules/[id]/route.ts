// src/app/api/capsules/[id]/route.ts
import { NextResponse } from "next/server";
import { getDB } from "@/lib/db";
import { getCurrentUser } from "@/lib/auth";
import { mapCapsuleRow, type CapsuleRow } from "@/lib/capsuleMapper";

export async function GET(
  _request: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await context.params;
    const db = await getDB();
    const user = await getCurrentUser();
    const userId = user?.id ?? "";

    const row = await db
      .prepare(
        `SELECT
           c.*,
           u.name AS creator_name,
           u.avatar_url AS creator_avatar,
           CASE WHEN b.capsule_id IS NOT NULL THEN 1 ELSE 0 END AS is_bookmarked,
           CASE WHEN l.capsule_id IS NOT NULL THEN 1 ELSE 0 END AS is_liked,
           (SELECT COUNT(*) FROM likes lk WHERE lk.capsule_id = c.id) AS like_count,
           (SELECT COUNT(*) FROM comments cm WHERE cm.capsule_id = c.id) AS comment_count
         FROM capsules c
         JOIN users u ON u.id = c.user_id
         LEFT JOIN bookmarks b ON b.capsule_id = c.id AND b.user_id = ?
         LEFT JOIN likes l ON l.capsule_id = c.id AND l.user_id = ?
         WHERE c.id = ?
         LIMIT 1`
      )
      .bind(userId, userId, id)
      .first<CapsuleRow>();

    if (!row) {
      return NextResponse.json({ error: "Capsule not found" }, { status: 404 });
    }

    if (row.visibility === "private" && row.user_id !== userId) {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    await db
      .prepare(`UPDATE capsules SET views = views + 1 WHERE id = ?`)
      .bind(id)
      .run();

    return NextResponse.json({
      capsule: mapCapsuleRow({ ...row, views: (row.views ?? 0) + 1 }),
    });
  } catch (error) {
    console.error("GET /api/capsules/[id] error:", error);
    return NextResponse.json(
      { error: "Failed to load capsule" },
      { status: 500 }
    );
  }
}

export async function DELETE(
  _request: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const user = await getCurrentUser();
    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { id } = await context.params;
    const db = await getDB();

    const existing = await db
      .prepare(`SELECT user_id FROM capsules WHERE id = ? LIMIT 1`)
      .bind(id)
      .first<{ user_id: string }>();

    if (!existing) {
      return NextResponse.json({ error: "Capsule not found" }, { status: 404 });
    }

    if (existing.user_id !== user.id) {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    await db.prepare(`DELETE FROM capsules WHERE id = ?`).bind(id).run();
    return NextResponse.json({ ok: true });
  } catch (error) {
    console.error("DELETE /api/capsules/[id] error:", error);
    return NextResponse.json(
      { error: "Failed to delete capsule" },
      { status: 500 }
    );
  }
}
