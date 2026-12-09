// src/app/api/capsules/route.ts
import { NextResponse } from "next/server";
import { z } from "zod";
import { getDB } from "@/lib/db";
import { getCurrentUser } from "@/lib/auth";
import { mapCapsuleRow, type CapsuleRow } from "@/lib/capsuleMapper";

const createCapsuleSchema = z.object({
  title: z.string().trim().min(1, "Title is required").max(150),
  content: z.string().trim().min(1, "Content is required").max(5000),
  description: z.string().trim().max(300).optional().default(""),
  imageUrl: z.string().max(1_500_000).optional().default(""),
  imageUrls: z.array(z.string().max(1_000_000)).max(4).optional(),
  imageSize: z
    .enum(["1:1", "4:5", "3:4", "1.91:1", "9:16"])
    .optional()
    .default("1:1"),
  mood: z.string().trim().min(1).max(32).default("Happy"),
  visibility: z.enum(["private", "public"]).default("private"),
  unlockAt: z.string().refine((val) => !Number.isNaN(Date.parse(val)), {
    message: "Invalid unlock date",
  }),
});

export async function GET(request: Request) {
  try {
    const db = await getDB();
    const user = await getCurrentUser();
    const { searchParams } = new URL(request.url);

    const page = Math.max(1, Number(searchParams.get("page") || "1"));
    const limit = Math.min(50, Math.max(1, Number(searchParams.get("limit") || "10")));
    const offset = (page - 1) * limit;
    const sort = searchParams.get("sort") === "popular" ? "popular" : "latest";
    const q = (searchParams.get("q") || "").trim();
    const mood = (searchParams.get("mood") || "").trim();
    const status = (searchParams.get("status") || "all").trim();

    const orderBy =
      sort === "popular" ? "c.views DESC, c.created_at DESC" : "c.created_at DESC";

    const whereClauses = ["c.visibility = 'public'"];
    const bindings: unknown[] = [];

    if (q) {
      whereClauses.push("(c.title LIKE ? OR u.name LIKE ? OR c.mood LIKE ?)");
      const like = `%${q}%`;
      bindings.push(like, like, like);
    }

    if (mood && mood.toLowerCase() !== "all") {
      whereClauses.push("LOWER(c.mood) = LOWER(?)");
      bindings.push(mood);
    }

    if (status === "locked") {
      whereClauses.push("c.unlock_at > ?");
      bindings.push(new Date().toISOString());
    } else if (status === "unlocked") {
      whereClauses.push("c.unlock_at <= ?");
      bindings.push(new Date().toISOString());
    }

    const whereSql = whereClauses.join(" AND ");
    const userId = user?.id ?? "";

    const sql = `
      SELECT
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
      WHERE ${whereSql}
      ORDER BY ${orderBy}
      LIMIT ? OFFSET ?
    `;

    const result = await db
      .prepare(sql)
      .bind(userId, userId, ...bindings, limit + 1, offset)
      .all<CapsuleRow>();

    const rows = result.results || [];
    const hasMore = rows.length > limit;
    const data = rows.slice(0, limit).map(mapCapsuleRow);

    const response = NextResponse.json({ data, hasMore, page });
    if (!user) {
      response.headers.set(
        "Cache-Control",
        "public, s-maxage=15, stale-while-revalidate=60"
      );
    } else {
      response.headers.set(
        "Cache-Control",
        "private, max-age=5, stale-while-revalidate=30"
      );
    }
    return response;
  } catch (error) {
    console.error("GET /api/capsules error:", error);
    return NextResponse.json(
      { error: "Failed to load capsules" },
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
    const parsed = createCapsuleSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Invalid input" },
        { status: 400 }
      );
    }

    const {
      title,
      content,
      description,
      imageUrl,
      imageUrls,
      imageSize,
      mood,
      visibility,
      unlockAt,
    } = parsed.data;

    const finalImages =
      imageUrls && imageUrls.length > 0
        ? imageUrls
        : imageUrl
        ? [imageUrl]
        : [];

    const db = await getDB();
    const id = crypto.randomUUID();
    const unlockIso = new Date(unlockAt).toISOString();

    await db
      .prepare(
        `INSERT INTO capsules (id, user_id, title, content, description, image_url, image_urls, image_size, mood, visibility, unlock_at)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
      )
      .bind(
        id,
        user.id,
        title,
        content,
        description,
        finalImages[0] || "",
        JSON.stringify(finalImages),
        imageSize,
        mood,
        visibility,
        unlockIso
      )
      .run();

    const row = await db
      .prepare(
        `SELECT
           c.*,
           u.name AS creator_name,
           u.avatar_url AS creator_avatar,
           0 AS is_bookmarked,
           0 AS is_liked,
           0 AS like_count,
           0 AS comment_count
         FROM capsules c
         JOIN users u ON u.id = c.user_id
         WHERE c.id = ?`
      )
      .bind(id)
      .first<CapsuleRow>();

    return NextResponse.json(
      { capsule: row ? mapCapsuleRow(row) : null },
      { status: 201 }
    );
  } catch (error) {
    console.error("POST /api/capsules error:", error);
    return NextResponse.json(
      { error: "Failed to create capsule" },
      { status: 500 }
    );
  }
}
