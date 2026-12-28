import { headers } from "next/headers";
import type { z } from "zod";
import { overLimit } from "./rate-limit";

/** Server-side Sarvam calls. Never import this from a client component. */

export class SarvamError extends Error {
  constructor(
    message: string,
    readonly status: number,
  ) {
    super(message);
  }
}

/** Call right before every Sarvam request. Throws a 429 when the limit is reached. */
export async function checkLimit(): Promise<void> {
  const forwarded = (await headers()).get("x-forwarded-for");
  const message = overLimit(forwarded?.split(",")[0].trim() || "unknown");
  if (message) throw new SarvamError(message, 429);
}

async function post(path: string, body: unknown): Promise<unknown> {
  const apiKey = process.env.SARVAM_API_KEY;
  if (!apiKey) {
    throw new SarvamError(
      "SARVAM_API_KEY is not set. Copy .env.example to .env.local, paste your Sarvam API key, and restart the dev server.",
      500,
    );
  }
  await checkLimit();
  let res: Response;
  try {
    res = await fetch(`https://api.sarvam.ai${path}`, {
      method: "POST",
      headers: { "api-subscription-key": apiKey, "content-type": "application/json" },
      body: JSON.stringify(body),
      signal: AbortSignal.timeout(20_000),
    });
  } catch {
    throw new SarvamError("Sarvam API tak pahunch nahi paaye — network check karo.", 502);
  }
  const data = await res.json().catch(() => null);
  if (!res.ok) {
    const detail = data?.error?.message ?? `HTTP ${res.status}`;
    throw new SarvamError(`Sarvam failed (${res.status}): ${detail}`, 502);
  }
  return data;
}

/** One structured LLM call. The reply must match `schema`, else this throws. */
export async function askLlm<T>(opts: {
  system: string;
  user: string;
  name: string;
  jsonSchema: object;
  schema: z.ZodType<T>;
}): Promise<T> {
  const data = (await post("/v1/chat/completions", {
    model: "sarvam-105b",
    reasoning_effort: null, // off: these are short extraction tasks
    temperature: 0.1,
    max_tokens: 1500,
    messages: [
      { role: "system", content: opts.system },
      { role: "user", content: opts.user },
    ],
    response_format: {
      type: "json_schema",
      json_schema: { name: opts.name, strict: true, schema: opts.jsonSchema },
    },
  })) as { choices?: { message?: { content?: string } }[] };
  try {
    return opts.schema.parse(JSON.parse(data.choices?.[0]?.message?.content ?? ""));
  } catch {
    throw new SarvamError("Sarvam LLM ka jawab sahi format mein nahi aaya.", 502);
  }
}

/** Text → base64 MP3. */
export async function speak(text: string, languageCode: string): Promise<string> {
  const data = (await post("/text-to-speech", {
    text,
    language_code: languageCode,
    model: "bulbul:v4-flash",
    output_audio_codec: "mp3",
  })) as { audios?: string[] };
  const audio = data.audios?.[0];
  if (!audio) throw new SarvamError("Sarvam TTS ne audio nahi bheja.", 502);
  return audio;
}
