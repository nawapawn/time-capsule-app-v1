// src/lib/auth.ts
import { cookies } from "next/headers";
import { getDB, getEnvVar } from "./db";
import type { UserProfile } from "@/types";

export const SESSION_COOKIE_NAME = "mc_session";
export const OAUTH_STATE_COOKIE = "mc_oauth_state";
const SESSION_DURATION_DAYS = 30;

interface UserRow {
  id: string;
  email: string;
  name: string;
  tagline: string;
  avatar_url: string;
  created_at: string;
}

export async function getCurrentUser(): Promise<UserProfile | null> {
  const cookieStore = await cookies();
  const sessionId = cookieStore.get(SESSION_COOKIE_NAME)?.value;
  if (!sessionId) return null;

  const db = await getDB();
  const row = await db
    .prepare(
      `SELECT u.id, u.email, u.name, u.tagline, u.avatar_url, u.created_at
       FROM sessions s
       JOIN users u ON u.id = s.user_id
       WHERE s.id = ? AND s.expires_at > datetime('now')
       LIMIT 1`
    )
    .bind(sessionId)
    .first<UserRow>();

  if (!row) return null;

  return {
    id: row.id,
    email: row.email,
    name: row.name,
    tagline: row.tagline,
    avatarUrl: row.avatar_url,
    createdAt: row.created_at,
  };
}

export async function createSession(userId: string): Promise<string> {
  const db = await getDB();
  const sessionId = crypto.randomUUID();
  const expiresAt = new Date(
    Date.now() + SESSION_DURATION_DAYS * 24 * 60 * 60 * 1000
  ).toISOString();

  await db
    .prepare(`INSERT INTO sessions (id, user_id, expires_at) VALUES (?, ?, ?)`)
    .bind(sessionId, userId, expiresAt)
    .run();

  return sessionId;
}

export async function deleteSession(sessionId: string): Promise<void> {
  const db = await getDB();
  await db.prepare(`DELETE FROM sessions WHERE id = ?`).bind(sessionId).run();
}

export async function getAppBaseUrl(requestUrl?: string): Promise<string> {
  const configured = await getEnvVar("NEXT_PUBLIC_APP_URL");
  if (configured) return configured.replace(/\/$/, "");
  if (requestUrl) {
    const url = new URL(requestUrl);
    return `${url.protocol}//${url.host}`;
  }
  return "http://localhost:3000";
}

export async function buildGoogleAuthUrl(state: string, requestUrl: string): Promise<string> {
  const clientId = await getEnvVar("GOOGLE_CLIENT_ID");
  if (!clientId) {
    throw new Error("GOOGLE_CLIENT_ID is not configured");
  }
  const baseUrl = await getAppBaseUrl(requestUrl);
  const redirectUri = `${baseUrl}/api/auth/google/callback`;

  const params = new URLSearchParams({
    client_id: clientId,
    redirect_uri: redirectUri,
    response_type: "code",
    scope: "openid email profile",
    access_type: "online",
    prompt: "select_account",
    state,
  });

  return `https://accounts.google.com/o/oauth2/v2/auth?${params.toString()}`;
}

export interface GoogleUserInfo {
  sub: string;
  email: string;
  name: string;
  picture?: string;
}

export async function exchangeGoogleCode(
  code: string,
  requestUrl: string
): Promise<GoogleUserInfo> {
  const clientId = await getEnvVar("GOOGLE_CLIENT_ID");
  const clientSecret = await getEnvVar("GOOGLE_CLIENT_SECRET");
  if (!clientId || !clientSecret) {
    throw new Error("Google OAuth credentials are not configured");
  }

  const baseUrl = await getAppBaseUrl(requestUrl);
  const redirectUri = `${baseUrl}/api/auth/google/callback`;

  const tokenRes = await fetch("https://oauth2.googleapis.com/token", {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams({
      code,
      client_id: clientId,
      client_secret: clientSecret,
      redirect_uri: redirectUri,
      grant_type: "authorization_code",
    }),
  });

  if (!tokenRes.ok) {
    const errText = await tokenRes.text();
    throw new Error(`Failed to exchange Google code: ${errText}`);
  }

  const tokenData = (await tokenRes.json()) as { access_token?: string };
  if (!tokenData.access_token) {
    throw new Error("No access token returned from Google");
  }

  const userRes = await fetch("https://www.googleapis.com/oauth2/v3/userinfo", {
    headers: { Authorization: `Bearer ${tokenData.access_token}` },
  });

  if (!userRes.ok) {
    throw new Error("Failed to fetch Google user profile");
  }

  return (await userRes.json()) as GoogleUserInfo;
}
