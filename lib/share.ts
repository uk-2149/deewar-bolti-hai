import { HomeDataSchema, type HomeData } from "./home";
import { SAMPLE_WALL_URL } from "./photo-urls";

/**
 * Handover link payload (FR-16).
 *
 * The whole house travels inside the URL **fragment**:
 *
 *     https://<deployment>/#ghar=v2.<base64url(deflate(json))>
 *
 * No backend, no account, no upload: the fragment never reaches the server,
 * so a sticker photographed off a wall leaks nothing to this deployment's
 * logs. Whoever scans the QR on another phone gets the same rooms, walls,
 * zones, paths, transcripts and house memory.
 *
 * What cannot travel: photos and recordings taken on the owner's phone. Those
 * live in that browser's IndexedDB under `idb:` references (lib/store.ts),
 * which mean nothing on another device, so they are dropped here. Those walls
 * open as a drawing ("Asli photo nahi hai") with their zones and transcripts.
 *
 * The JSON is a tuple wire format (no repeated keys, no `homeId` on every
 * row) and compressed, because a QR code printed on a switchboard sticker has
 * to stay small enough to scan. Uncompressed, three walls were already too many.
 */

export const SHARE_HASH = "ghar";
const WIRE_VERSION = 2;
const PREFIX = `v${WIRE_VERSION}.`;
/** Stands for the bundled sample photo, which every copy of the app already has. */
const SAMPLE_PHOTO_REF = "sample:tv-wall";
/** A real house unpacks to a few KB. Stops a tiny link from unpacking into gigabytes. */
const MAX_JSON_BYTES = 200_000;

/**
 * A QR holds 2953 bytes at version 40, error correction L, byte mode. We stay
 * well under that: a denser code fails to scan off a small printed sticker.
 */
export const MAX_SHARE_BYTES = 2400;

export const SHARE_PROBLEMS = {
  "too-big":
    "Ghar is sticker ke liye bahut bada hai. Lambi transcripts sabse zyada jagah leti hain — thoda data hata ke dobara koshish karo.",
  "bad-format":
    "Link adhoora ya kharab hai. QR poora scan hua ho to dobara koshish karo, warna jisne bheja hai usse naya link maango.",
  "bad-data":
    "Link khul gaya par isme ghar ka data theek nahi hai. Is phone ka apna ghar waisa hi hai; kuch badla nahi.",
} as const;

export type ShareProblem = keyof typeof SHARE_PROBLEMS;

export type EncodeResult =
  | { ok: true; payload: string; bytes: number }
  | { ok: false; problem: "too-big"; bytes: number; message: string };

export type DecodeResult =
  | { ok: true; data: HomeData }
  | { ok: false; problem: ShareProblem; message: string };

/** Tuple wire format. Positions are arrays so no key names repeat. */
type Wire = {
  v: number;
  home: [string, string];
  rooms: [string, string][];
  walls: [
    string, // id
    string, // roomId
    string, // name
    number, // widthCm
    number, // heightCm
    string | null, // photoUrl (app files only)
    string | null, // capturedAt
    [string, number, number][], // anchors
  ][];
  notes: [
    string, // id
    string, // wallId
    string, // transcript
    string, // language
    string, // speakerRole
    true | null, // audioIsSynthetic
    string | null, // audioUrl (app files only)
    [string, string, string | null][], // tags
  ][];
  paths: [
    string, // id
    string, // wallId
    string, // kind
    string, // label
    number, // widthCm
    number | null, // depthCm
    number, // safetyMarginCm
    string | null, // voiceNoteId
    [number, number][], // pointsCm
  ][];
  zones: [
    string, // id
    string, // wallId
    string, // kind
    string, // label
    [number, number][], // polygon
  ][];
  memory: [
    string, // id
    string, // kind
    string, // label
    string, // value
    string | null, // audioUrl (app files only)
  ][];
};

/** Only files shipped with the app can travel; photos and audio on this phone cannot. */
const portable = (url: string | undefined): string | null =>
  url === SAMPLE_WALL_URL || url?.startsWith("data:image/") ? SAMPLE_PHOTO_REF : url?.startsWith("/sample/") ? url : null;

/** The reverse. Anything else in a link is ignored, so a link cannot load outside files. */
const fromPortable = (ref: string | undefined): string | undefined =>
  ref === SAMPLE_PHOTO_REF ? SAMPLE_WALL_URL : ref?.startsWith("/sample/") ? ref : undefined;

/** Three decimals is finer than a millimetre; more only costs QR space. */
const round = (n: number): number => Math.round(n * 1000) / 1000;

async function deflate(text: string): Promise<Uint8Array> {
  const stream = new Blob([text]).stream().pipeThrough(new CompressionStream("deflate-raw"));
  return new Uint8Array(await new Response(stream).arrayBuffer());
}

async function inflate(bytes: Uint8Array<ArrayBuffer>): Promise<string> {
  const reader = new Blob([bytes])
    .stream()
    .pipeThrough(new DecompressionStream("deflate-raw"))
    .getReader();
  const decoder = new TextDecoder();
  let text = "";
  let size = 0;
  for (;;) {
    const { done, value } = await reader.read();
    if (done) return text + decoder.decode();
    size += value.length;
    if (size > MAX_JSON_BYTES) {
      void reader.cancel();
      throw new Error("payload unpacks too big");
    }
    text += decoder.decode(value, { stream: true });
  }
}

function toBase64Url(bytes: Uint8Array): string {
  let binary = "";
  for (const byte of bytes) binary += String.fromCharCode(byte);
  return btoa(binary).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}

function fromBase64Url(text: string): Uint8Array<ArrayBuffer> {
  if (!/^[A-Za-z0-9_-]*$/.test(text)) throw new Error("not base64url");
  const binary = atob(text.replace(/-/g, "+").replace(/_/g, "/"));
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i += 1) bytes[i] = binary.charCodeAt(i);
  return bytes;
}

/** Packs the house into a link payload. Refuses a house that will not fit. */
export async function encodeShare(home: HomeData): Promise<EncodeResult> {
  const wire: Wire = {
    v: WIRE_VERSION,
    home: [home.home.id, home.home.name],
    rooms: home.rooms.map((r) => [r.id, r.name]),
    walls: home.walls.map((w) => [
      w.id,
      w.roomId,
      w.name,
      round(w.widthCm),
      round(w.heightCm),
      portable(w.photoUrl),
      w.capturedAt ?? null,
      w.anchors.map((a) => [a.kind, round(a.xCm), round(a.yCm)]),
    ]),
    notes: home.voiceNotes.map((n) => [
      n.id,
      n.wallId,
      n.transcript,
      n.language,
      n.speakerRole,
      n.audioIsSynthetic ? true : null,
      portable(n.audioUrl),
      n.tags.map((t) => [t.type, t.label, t.positionHint ?? null]),
    ]),
    paths: home.paths.map((p) => [
      p.id,
      p.wallId,
      p.kind,
      p.label,
      round(p.widthCm),
      p.depthCm === undefined ? null : round(p.depthCm),
      round(p.safetyMarginCm),
      p.voiceNoteId ?? null,
      p.pointsCm.map((pt) => [round(pt.x), round(pt.y)]),
    ]),
    zones: home.zones.map((z) => [
      z.id,
      z.wallId,
      z.kind,
      z.label,
      z.polygon.map((pt) => [round(pt.x), round(pt.y)]),
    ]),
    memory: home.memoryItems.map((m) => [m.id, m.kind, m.label, m.value, portable(m.audioUrl)]),
  };

  const payload = PREFIX + toBase64Url(await deflate(JSON.stringify(wire)));
  const bytes = payload.length;
  if (bytes > MAX_SHARE_BYTES) {
    return { ok: false, problem: "too-big", bytes, message: SHARE_PROBLEMS["too-big"] };
  }
  return { ok: true, payload, bytes };
}

const bad = (problem: ShareProblem): DecodeResult => ({ ok: false, problem, message: SHARE_PROBLEMS[problem] });

const list = (v: unknown): unknown[] => {
  if (!Array.isArray(v)) throw new Error("expected a list");
  return v;
};
const text = (v: unknown): string => {
  if (typeof v !== "string") throw new Error("expected a string");
  return v;
};
const number = (v: unknown): number => {
  if (typeof v !== "number" || !Number.isFinite(v)) throw new Error("expected a number");
  return v;
};
const optionalText = (v: unknown): string | undefined =>
  v === null || v === undefined ? undefined : text(v);
const optionalNumber = (v: unknown): number | undefined =>
  v === null || v === undefined ? undefined : number(v);

function fromWire(raw: unknown): unknown {
  if (typeof raw !== "object" || raw === null) throw new Error("expected an object");
  const w = raw as Record<string, unknown>;
  if (w.v !== WIRE_VERSION) throw new Error("unknown payload version");

  const home = list(w.home);
  const homeId = text(home[0]);

  return {
    home: { id: homeId, name: text(home[1]) },
    rooms: list(w.rooms).map((row) => {
      const r = list(row);
      return { id: text(r[0]), homeId, name: text(r[1]) };
    }),
    walls: list(w.walls).map((row) => {
      const x = list(row);
      return {
        id: text(x[0]),
        roomId: text(x[1]),
        name: text(x[2]),
        widthCm: number(x[3]),
        heightCm: number(x[4]),
        photoUrl: fromPortable(optionalText(x[5])),
        capturedAt: optionalText(x[6]),
        anchors: list(x[7]).map((anchor) => {
          const a = list(anchor);
          return { kind: text(a[0]), xCm: number(a[1]), yCm: number(a[2]) };
        }),
      };
    }),
    voiceNotes: list(w.notes).map((row) => {
      const x = list(row);
      return {
        id: text(x[0]),
        wallId: text(x[1]),
        transcript: text(x[2]),
        language: text(x[3]),
        speakerRole: text(x[4]),
        audioIsSynthetic: x[5] === true ? true : undefined,
        audioUrl: fromPortable(optionalText(x[6])),
        tags: list(x[7]).map((tag) => {
          const t = list(tag);
          return {
            type: text(t[0]),
            label: text(t[1]),
            positionHint: t[2] === null || t[2] === undefined ? null : text(t[2]),
          };
        }),
      };
    }),
    paths: list(w.paths).map((row) => {
      const x = list(row);
      return {
        id: text(x[0]),
        wallId: text(x[1]),
        kind: text(x[2]),
        label: text(x[3]),
        widthCm: number(x[4]),
        depthCm: optionalNumber(x[5]),
        safetyMarginCm: number(x[6]),
        voiceNoteId: optionalText(x[7]),
        pointsCm: list(x[8]).map((point) => {
          const p = list(point);
          return { x: number(p[0]), y: number(p[1]) };
        }),
      };
    }),
    zones: list(w.zones).map((row) => {
      const x = list(row);
      return {
        id: text(x[0]),
        wallId: text(x[1]),
        kind: text(x[2]),
        label: text(x[3]),
        polygon: list(x[4]).map((point) => {
          const p = list(point);
          return { x: number(p[0]), y: number(p[1]) };
        }),
      };
    }),
    memoryItems: list(w.memory).map((row) => {
      const x = list(row);
      return {
        id: text(x[0]),
        homeId,
        kind: text(x[1]),
        label: text(x[2]),
        value: text(x[3]),
        audioUrl: fromPortable(optionalText(x[4])),
      };
    }),
  };
}

/**
 * Reads a payload back into a house. Every failure returns a message the UI
 * can show as-is: a half-scanned QR and a tampered link must never open a
 * half-empty house that looks real.
 */
export async function decodeShare(payload: string): Promise<DecodeResult> {
  if (payload.length === 0) return bad("bad-format");
  if (payload.length > MAX_SHARE_BYTES) return bad("too-big");
  if (!payload.startsWith(PREFIX)) return bad("bad-format");

  let shape: unknown;
  try {
    shape = fromWire(JSON.parse(await inflate(fromBase64Url(payload.slice(PREFIX.length)))));
  } catch {
    return bad("bad-format");
  }

  // Same schema the app uses for its own store: a link cannot smuggle in a
  // wall without a size, a path under the 10 cm safety margin, and so on.
  const parsed = HomeDataSchema.safeParse(shape);
  if (!parsed.success) return bad("bad-data");
  return { ok: true, data: parsed.data };
}

/** The sticker's link. The payload sits in the fragment, so it never leaves the phone. */
export function shareUrlFor(origin: string, payload: string): string {
  return `${origin}/#${SHARE_HASH}=${payload}`;
}

/** Payload out of `window.location.hash`, or null when there is none. */
export function readShareHash(hash: string): string | null {
  const raw = hash.startsWith("#") ? hash.slice(1) : hash;
  if (!raw) return null;
  return new URLSearchParams(raw).get(SHARE_HASH);
}
