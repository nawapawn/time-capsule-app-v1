// src/app/api/capsules/[id]/like/route.ts
import { NextResponse } from "next/server";
import { getDB } from "@/lib/db";
import { getCurrentUser } from "@/lib/auth";

export async function POST(
  _request: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const user = await getCurrentUser();
    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { id: capsuleId } = await context.params;
    const db = await getDB();

    const capsule = await db
      .prepare(`SELECT id, user_id, title FROM capsules WHERE id = ? LIMIT 1`)
      .bind(capsuleId)
      .first<{ id: string; user_id: string; title: string }>();

    if (!capsule) {
      return NextResponse.json({ error: "Capsule not found" }, { status: 404 });
    }

    const existing = await db
      .prepare(
        `SELECT 1 AS found FROM likes WHERE user_id = ? AND capsule_id = ? LIMIT 1`
      )
      .bind(user.id, capsuleId)
      .first<{ found: number }>();

    let liked: boolean;
    if (existing) {
      await db
        .prepare(`DELETE FROM likes WHERE user_id = ? AND capsule_id = ?`)
        .bind(user.id, capsuleId)
        .run();
      liked = false;
    } else {
      await db
        .prepare(`INSERT INTO likes (user_id, capsule_id) VALUES (?, ?)`)
        .bind(user.id, capsuleId)
        .run();
      liked = true;

      if (capsule.user_id !== user.id) {
        await db
          .prepare(
            `INSERT INTO notifications (id, user_id, title, description, href)
             VALUES (?, ?, ?, ?, ?)`
          )
          .bind(
            crypto.randomUUID(),
            capsule.user_id,
            "New Like",
            `${user.name} liked "${capsule.title}"`,
            `/capsule/${capsuleId}`
          )
          .run();
      }
    }

    const countRow = await db
      .prepare(`SELECT COUNT(*) AS cnt FROM likes WHERE capsule_id = ?`)
      .bind(capsuleId)
      .first<{ cnt: number }>();

    return NextResponse.json({
      liked,
      likesCount: Number(countRow?.cnt ?? 0),
    });
  } catch (error) {
    console.error("POST /api/capsules/[id]/like error:", error);
    return NextResponse.json(
      { error: "Failed to toggle like" },
      { status: 500 }
    );
  }
}
