// src/app/api/capsules/[id]/route.ts
import { NextResponse } from "next/server";
import { z } from "zod";
import { getDB } from "@/lib/db";
import { getCurrentUser } from "@/lib/auth";
import { mapCapsuleRow, mapCapsuleRowForEdit, type CapsuleRow } from "@/lib/capsuleMapper";

const updateLockedCapsuleSchema = z.object({
  title: z.string().trim().min(1, "Title is required").max(150).optional(),
  content: z.string().trim().min(1, "Content is required").max(5000).optional(),
  imageUrls: z.array(z.string().max(1_000_000)).max(4).optional(),
  imageSize: z.enum(["1:1", "4:5", "3:4", "1.91:1", "9:16"]).optional(),
  mood: z.string().trim().min(1).max(32).optional(),
  visibility: z.enum(["private", "public"]).optional(),
  unlockAt: z
    .string()
    .refine((val) => !Number.isNaN(Date.parse(val)), {
      message: "Invalid unlock date",
    })
    .optional(),
});

const updateUnlockedCapsuleSchema = z.object({
  visibility: z.enum(["private", "public"]),
});

export async function GET(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await context.params;
    const { searchParams } = new URL(request.url);
    const forEdit = searchParams.get("edit") === "1";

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

    if (!forEdit) {
      await db
        .prepare(`UPDATE capsules SET views = views + 1 WHERE id = ?`)
        .bind(id)
        .run();
    }

    const includeLockedContent = forEdit && row.user_id === userId;
    const mappedRow = { ...row, views: forEdit ? row.views : (row.views ?? 0) + 1 };

    return NextResponse.json({
      capsule: includeLockedContent
        ? mapCapsuleRowForEdit(mappedRow)
        : mapCapsuleRow(mappedRow),
    });
  } catch (error) {
    console.error("GET /api/capsules/[id] error:", error);
    return NextResponse.json(
      { error: "Failed to load capsule" },
      { status: 500 }
    );
  }
}

export async function PATCH(
  request: Request,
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
      .prepare(`SELECT * FROM capsules WHERE id = ? LIMIT 1`)
      .bind(id)
      .first<CapsuleRow>();

    if (!existing) {
      return NextResponse.json({ error: "Capsule not found" }, { status: 404 });
    }

    if (existing.user_id !== user.id) {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    const isLocked = new Date(existing.unlock_at).getTime() > Date.now();
    const body = await request.json();

    if (!isLocked) {
      // Opened capsules can ONLY change visibility (Private / Public)
      const parsed = updateUnlockedCapsuleSchema.safeParse(body);
      if (!parsed.success) {
        return NextResponse.json(
          { error: "Opened capsules can only change privacy (Private/Public)." },
          { status: 400 }
        );
      }

      await db
        .prepare(`UPDATE capsules SET visibility = ? WHERE id = ?`)
        .bind(parsed.data.visibility, id)
        .run();
    } else {
      // Locked capsules can be fully edited
      const parsed = updateLockedCapsuleSchema.safeParse(body);
      if (!parsed.success) {
        return NextResponse.json(
          { error: parsed.error.issues[0]?.message || "Invalid input" },
          { status: 400 }
        );
      }

      const d = parsed.data;
      const nextUnlockAt = d.unlockAt
        ? new Date(d.unlockAt).toISOString()
        : existing.unlock_at;

      if (d.unlockAt && new Date(nextUnlockAt).getTime() <= Date.now()) {
        return NextResponse.json(
          { error: "Unlock date and time must be in the future." },
          { status: 400 }
        );
      }

      const nextTitle = d.title ?? existing.title;
      const nextContent = d.content ?? existing.content;
      const nextMood = d.mood ?? existing.mood;
      const nextVisibility = d.visibility ?? existing.visibility;
      const nextImageSize = d.imageSize ?? existing.image_size ?? "small";

      let nextImageUrlsJson = existing.image_urls ?? "[]";
      let nextImageUrl = existing.image_url ?? "";
      if (d.imageUrls !== undefined) {
        nextImageUrlsJson = JSON.stringify(d.imageUrls);
        nextImageUrl = d.imageUrls[0] || "";
      }

      await db
        .prepare(
          `UPDATE capsules
           SET title = ?, content = ?, mood = ?, visibility = ?, unlock_at = ?, image_url = ?, image_urls = ?, image_size = ?
           WHERE id = ?`
        )
        .bind(
          nextTitle,
          nextContent,
          nextMood,
          nextVisibility,
          nextUnlockAt,
          nextImageUrl,
          nextImageUrlsJson,
          nextImageSize,
          id
        )
        .run();
    }

    const updated = await db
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
      .bind(user.id, user.id, id)
      .first<CapsuleRow>();

    return NextResponse.json({
      capsule: updated ? mapCapsuleRow(updated) : null,
    });
  } catch (error) {
    console.error("PATCH /api/capsules/[id] error:", error);
    return NextResponse.json(
      { error: "Failed to update capsule" },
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
