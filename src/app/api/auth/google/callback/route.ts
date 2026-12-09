// src/app/api/auth/google/callback/route.ts
import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import {
  createSession,
  exchangeGoogleCode,
  getAppBaseUrl,
  OAUTH_STATE_COOKIE,
  SESSION_COOKIE_NAME,
} from "@/lib/auth";
import { getDB } from "@/lib/db";

export async function GET(request: Request) {
  const baseUrl = await getAppBaseUrl(request.url);
  const { searchParams } = new URL(request.url);
  const code = searchParams.get("code");
  const state = searchParams.get("state");
  const oauthError = searchParams.get("error");

  if (oauthError || !code) {
    return NextResponse.redirect(`${baseUrl}/login?error=google_cancelled`);
  }

  const cookieStore = await cookies();
  const savedState = cookieStore.get(OAUTH_STATE_COOKIE)?.value;
  if (!state || !savedState || state !== savedState) {
    return NextResponse.redirect(`${baseUrl}/login?error=invalid_state`);
  }

  try {
    const googleUser = await exchangeGoogleCode(code, request.url);
    const db = await getDB();

    // Upsert user by google_id
    const existing = await db
      .prepare(`SELECT id FROM users WHERE google_id = ? LIMIT 1`)
      .bind(googleUser.sub)
      .first<{ id: string }>();

    let userId: string;
    if (existing) {
      userId = existing.id;
      await db
        .prepare(
          `UPDATE users SET email = ?, updated_at = datetime('now') WHERE id = ?`
        )
        .bind(googleUser.email, userId)
        .run();
    } else {
      userId = crypto.randomUUID();
      await db
        .prepare(
          `INSERT INTO users (id, google_id, email, name, avatar_url)
           VALUES (?, ?, ?, ?, ?)`
        )
        .bind(
          userId,
          googleUser.sub,
          googleUser.email,
          googleUser.name || googleUser.email.split("@")[0],
          googleUser.picture || ""
        )
        .run();

      // Welcome notification for new user
      await db
        .prepare(
          `INSERT INTO notifications (id, user_id, title, description, href)
           VALUES (?, ?, ?, ?, ?)`
        )
        .bind(
          crypto.randomUUID(),
          userId,
          "Welcome to Memory Capsule!",
          "Seal your first memory and set a future unlock date.",
          "/profile"
        )
        .run();
    }

    const sessionId = await createSession(userId);
    const response = NextResponse.redirect(`${baseUrl}/home`);
    response.cookies.delete(OAUTH_STATE_COOKIE);
    response.cookies.set(SESSION_COOKIE_NAME, sessionId, {
      httpOnly: true,
      sameSite: "lax",
      secure: process.env.NODE_ENV === "production",
      path: "/",
      maxAge: 60 * 60 * 24 * 30, // 30 days
    });

    return response;
  } catch (error) {
    console.error("Google OAuth callback error:", error);
    return NextResponse.redirect(`${baseUrl}/login?error=oauth_failed`);
  }
}
