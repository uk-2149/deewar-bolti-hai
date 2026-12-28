import { NextRequest, NextResponse } from "next/server";
import { SarvamError, checkLimit } from "@/lib/sarvam";

/**
 * POST /api/transcribe
 * Accepts multipart form-data with an `file` audio field (webm/wav/mp3/...,
 * up to 30s — Sarvam REST limit) and forwards it to Sarvam speech-to-text.
 *
 * Model: saaras:v4 (current default). If v4 is unavailable on the account,
 * change MODEL to "saaras:v3" — same endpoint, same params.
 * Mode "transcribe" keeps the transcript in the spoken language;
 * language_code is omitted so Sarvam auto-detects (Hindi/Odia/Hinglish/...).
 */

const MODEL = "saaras:v4";

// Bias recognition toward the words a mistri actually says on site.
const KEYTERMS = [
  "garam paani",
  "thanda paani",
  "switchboard",
  "conduit",
  "drain",
  "valve",
  "waterproofing",
  "plaster",
  "mistri",
];

export async function POST(req: NextRequest) {
  const apiKey = process.env.SARVAM_API_KEY;
  if (!apiKey) {
    return NextResponse.json(
      {
        error:
          "SARVAM_API_KEY is not set. Copy .env.example to .env.local, paste your Sarvam API key, and restart the dev server.",
      },
      { status: 500 },
    );
  }

  let form: FormData;
  try {
    form = await req.formData();
  } catch {
    return NextResponse.json(
      { error: "Expected multipart form-data with an audio file." },
      { status: 400 },
    );
  }

  const file = form.get("file");
  if (!(file instanceof File) || file.size === 0) {
    return NextResponse.json(
      { error: "No audio file received. Record something first, phir bhejo." },
      { status: 400 },
    );
  }

  // 30 s of speech is well under this; don't forward anything bigger.
  if (file.size > 10 * 1024 * 1024) {
    return NextResponse.json(
      { error: "Audio file bahut badi hai. 30 second ka voice note upload karo." },
      { status: 413 },
    );
  }

  try {
    await checkLimit();
  } catch (e) {
    if (e instanceof SarvamError) return NextResponse.json({ error: e.message }, { status: e.status });
    throw e;
  }

  const sarvamForm = new FormData();
  sarvamForm.append("file", file, file.name || "voice-note.webm");
  sarvamForm.append("model", MODEL);
  sarvamForm.append("mode", "transcribe");
  sarvamForm.append("keyterms", JSON.stringify(KEYTERMS));

  let res: Response;
  try {
    res = await fetch("https://api.sarvam.ai/speech-to-text", {
      method: "POST",
      headers: { "api-subscription-key": apiKey },
      body: sarvamForm,
      signal: AbortSignal.timeout(20_000), // a stalled call must not leave the user waiting
    });
  } catch (e) {
    const slow = e instanceof Error && e.name === "TimeoutError";
    return NextResponse.json(
      {
        error: slow
          ? "Sarvam ne time pe jawab nahi diya. Dobara try karo."
          : "Sarvam API tak pahunch nahi paaye — network check karo aur dobara try karo.",
      },
      { status: slow ? 504 : 502 },
    );
  }

  const data: unknown = await res.json().catch(() => null);

  if (!res.ok) {
    if (res.status === 400 && /invalid (audio file|file type)|check the audio format|determine audio duration/i.test(JSON.stringify(data))) {
      return NextResponse.json(
        {
          error:
            "Yeh audio file khul nahi rahi. MP3 ya WAV file upload karo, ya Bolo dabake seedha record karo.",
        },
        { status: 415 },
      );
    }
    const detail =
      data && typeof data === "object" && "error" in data
        ? JSON.stringify((data as { error: unknown }).error)
        : `HTTP ${res.status}`;
    return NextResponse.json(
      { error: `Sarvam STT failed (${res.status}): ${detail}` },
      { status: 502 },
    );
  }

  const { transcript, language_code, language_probability } = data as {
    transcript?: string;
    language_code?: string | null;
    language_probability?: number;
  };

  if (!transcript) {
    return NextResponse.json(
      { error: "Sarvam returned an empty transcript — audio shayad bahut chhota ya silent tha." },
      { status: 502 },
    );
  }

  return NextResponse.json({
    transcript,
    language_code: language_code ?? null,
    language_probability: language_probability ?? null,
    model: MODEL,
  });
}
