// src/app/api/capsules/mine/route.ts
import { NextResponse } from "next/server";
import { getDB } from "@/lib/db";
import { getCurrentUser } from "@/lib/auth";
import { mapCapsuleRow, type CapsuleRow } from "@/lib/capsuleMapper";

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
           CASE WHEN b.capsule_id IS NOT NULL THEN 1 ELSE 0 END AS is_bookmarked,
           (SELECT COUNT(*) FROM comments cm WHERE cm.capsule_id = c.id) AS comment_count
         FROM capsules c
         JOIN users u ON u.id = c.user_id
         LEFT JOIN bookmarks b ON b.capsule_id = c.id AND b.user_id = ?
         WHERE c.user_id = ?
         ORDER BY c.created_at DESC`
      )
      .bind(user.id, user.id)
      .all<CapsuleRow>();

    const data = (result.results || []).map(mapCapsuleRow);
    return NextResponse.json({ data });
  } catch (error) {
    console.error("GET /api/capsules/mine error:", error);
    return NextResponse.json(
      { error: "Failed to load your capsules" },
      { status: 500 }
    );
  }
}
