import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { LANG_NAMES } from "@/lib/home";
import { SarvamError, speak } from "@/lib/sarvam";

/** POST /api/speak — { text, languageCode } → MP3 from Sarvam TTS. */

const Body = z.object({
  text: z.string().trim().min(1).max(2500), // Sarvam limit per request
  languageCode: z.string().refine((code) => code in LANG_NAMES),
});

export async function POST(req: NextRequest) {
  const body = Body.safeParse(await req.json().catch(() => null));
  if (!body.success) {
    return NextResponse.json({ error: "Bolne ke liye text ya bhasha sahi nahi hai." }, { status: 400 });
  }
  try {
    const audio = await speak(body.data.text, body.data.languageCode);
    return new NextResponse(Buffer.from(audio, "base64"), { headers: { "content-type": "audio/mpeg" } });
  } catch (e) {
    if (e instanceof SarvamError) return NextResponse.json({ error: e.message }, { status: e.status });
    throw e;
  }
}
