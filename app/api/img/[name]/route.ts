import { SAMPLE_WALL_PHOTO } from "@/lib/sample-wall-photo";
import { STORY_ASK_PHOTO, STORY_MISTRI_PHOTO, STORY_QR_PHOTO } from "@/lib/story-photos";

/** Serves the AI-generated sample photos as real cached images (server-only data URIs). */
const PHOTOS: Record<string, string> = {
  "sample-wall": SAMPLE_WALL_PHOTO,
  "story-mistri": STORY_MISTRI_PHOTO,
  "story-ask": STORY_ASK_PHOTO,
  "story-qr": STORY_QR_PHOTO,
};
const cache = new Map<string, Buffer>();

export async function GET(_req: Request, { params }: { params: Promise<{ name: string }> }) {
  const { name } = await params;
  const uri = PHOTOS[name];
  if (!uri) return new Response("Not found", { status: 404 });
  let bytes = cache.get(name);
  if (!bytes) {
    bytes = Buffer.from(uri.slice(uri.indexOf(",") + 1), "base64");
    cache.set(name, bytes);
  }
  return new Response(new Uint8Array(bytes), {
    headers: {
      "Content-Type": "image/webp",
      "Cache-Control": "public, max-age=31536000, immutable",
    },
  });
}
