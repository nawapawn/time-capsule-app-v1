// src/app/api/translate/route.ts
import { NextResponse } from "next/server";
import { z } from "zod";

const translateSchema = z.object({
  text: z.string().trim().min(1).max(3000),
  targetLang: z.enum(["th", "en"]).optional(),
});

function hasThaiChars(text: string): boolean {
  return /[\u0E00-\u0E7F]/.test(text);
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const parsed = translateSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: "Invalid text" }, { status: 400 });
    }

    const { text } = parsed.data;
    const tl = parsed.data.targetLang || (hasThaiChars(text) ? "en" : "th");

    const url = `https://translate.googleapis.com/translate_a/single?client=gtx&sl=auto&tl=${tl}&dt=t&q=${encodeURIComponent(
      text
    )}`;

    const res = await fetch(url, {
      headers: { "User-Agent": "Mozilla/5.0" },
      cache: "force-cache",
    });

    if (!res.ok) {
      throw new Error(`Translate API returned ${res.status}`);
    }

    const data = (await res.json()) as Array<Array<[string]>>;
    const translated = (data?.[0] || [])
      .map((seg) => (Array.isArray(seg) ? seg[0] : ""))
      .join("");

    return NextResponse.json({
      translated: translated || text,
      targetLang: tl,
    });
  } catch (error) {
    console.error("POST /api/translate error:", error);
    return NextResponse.json(
      { error: "Translation unavailable right now" },
      { status: 500 }
    );
  }
}
