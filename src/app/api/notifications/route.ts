// src/app/api/notifications/route.ts
import { NextResponse } from "next/server";
import { getDB } from "@/lib/db";
import { getCurrentUser } from "@/lib/auth";
import type { AppNotification } from "@/types";

interface NotificationRow {
  id: string;
  title: string;
  description: string;
  href: string | null;
  is_read: number;
  created_at: string;
}

export async function GET() {
  try {
    const user = await getCurrentUser();
    if (!user) {
      return NextResponse.json({ notifications: [] });
    }

    const db = await getDB();
    const result = await db
      .prepare(
        `SELECT id, title, description, href, is_read, created_at
         FROM notifications
         WHERE user_id = ?
         ORDER BY created_at DESC
         LIMIT 30`
      )
      .bind(user.id)
      .all<NotificationRow>();

    const notifications: AppNotification[] = (result.results || []).map(
      (r: NotificationRow) => ({
      id: r.id,
      title: r.title,
      description: r.description,
      href: r.href,
      isRead: Boolean(r.is_read),
      createdAt: r.created_at,
    }));

    return NextResponse.json({ notifications });
  } catch (error) {
    console.error("GET /api/notifications error:", error);
    return NextResponse.json({ notifications: [] });
  }
}

export async function PATCH() {
  try {
    const user = await getCurrentUser();
    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const db = await getDB();
    await db
      .prepare(`UPDATE notifications SET is_read = 1 WHERE user_id = ?`)
      .bind(user.id)
      .run();

    return NextResponse.json({ ok: true });
  } catch (error) {
    console.error("PATCH /api/notifications error:", error);
    return NextResponse.json(
      { error: "Failed to update notifications" },
      { status: 500 }
    );
  }
}
