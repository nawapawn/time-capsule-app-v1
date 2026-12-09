// src/app/api/auth/google/route.ts
import { NextResponse } from "next/server";
import { buildGoogleAuthUrl, OAUTH_STATE_COOKIE } from "@/lib/auth";

export async function GET(request: Request) {
  try {
    const state = crypto.randomUUID();
    const authUrl = await buildGoogleAuthUrl(state, request.url);

    const response = NextResponse.redirect(authUrl);
    response.cookies.set(OAUTH_STATE_COOKIE, state, {
      httpOnly: true,
      sameSite: "lax",
      secure: process.env.NODE_ENV === "production",
      path: "/",
      maxAge: 60 * 10, // 10 minutes
    });

    return response;
  } catch (error) {
    console.error("Google OAuth init error:", error);
    const url = new URL("/login?error=oauth_not_configured", request.url);
    return NextResponse.redirect(url);
  }
}
