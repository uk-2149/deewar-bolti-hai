import { z } from "zod";

/** Shapes follow data/sample-home.json (docs/TECHNICAL.md §4). */

export const SAFETY_MARGIN_CM = 10; // never shrink: this is what makes approximate tracing safe

const Point = z.object({ x: z.number().finite(), y: z.number().finite() });

export const TagSchema = z.object({
  type: z.enum(["pipe", "wire", "valve", "drain"]),
  label: z.string().min(1).max(120),
  /** Only the mistri's own words; null when he gave no position. */
  positionHint: z.string().max(300).nullable(),
});

const AnchorSchema = z.object({
  kind: z.enum(["switchboard", "door", "window", "floor_line"]),
  xCm: z.number(),
  yCm: z.number(),
});

const WallSchema = z.object({
  id: z.string(),
  roomId: z.string(),
  name: z.string().max(120),
  widthCm: z.number().positive(),
  heightCm: z.number().positive(),
  anchors: z.array(AnchorSchema),
  photoUrl: z.string().optional(),
  capturedAt: z.string().optional(), // missing = suggested wall, photo still to be taken
});

const PathSchema = z.object({
  id: z.string(),
  wallId: z.string(),
  kind: z.enum(["pipe", "wire", "drain"]),
  label: z.string().max(120),
  pointsCm: z.array(Point).min(2), // origin bottom-left, y up
  widthCm: z.number().positive(),
  depthCm: z.number().nonnegative().optional(),
  safetyMarginCm: z.number().min(SAFETY_MARGIN_CM),
  voiceNoteId: z.string().optional(),
});

const ZoneSchema = z.object({
  id: z.string(),
  wallId: z.string(),
  kind: z.enum(["danger", "safe"]),
  label: z.string().max(120),
  polygon: z.array(Point).min(3), // 0–1 over the photo, origin top-left, y down
});

const VoiceNoteSchema = z.object({
  id: z.string(),
  wallId: z.string(),
  transcript: z.string().max(5000),
  language: z.string(),
  speakerRole: z.enum(["electrician", "plumber", "mason", "owner"]),
  tags: z.array(TagSchema),
  audioUrl: z.string().optional(),
  /** True for the seeded placeholder: a synthetic voice, not a real mistri. */
  audioIsSynthetic: z.boolean().optional(),
});

/** One remembered fact, as taken from speech or typed by the owner. */
export const MemoryFactSchema = z.object({
  kind: z.enum(["main_valve", "paint_code", "tile_batch", "waterproofing", "other"]),
  label: z.string().max(120),
  value: z.string().max(500),
});

const MemoryItemSchema = MemoryFactSchema.extend({
  id: z.string(),
  homeId: z.string(),
  /** Original recording, when the entry was spoken. */
  audioUrl: z.string().optional(),
});

export const HomeDataSchema = z.object({
  home: z.object({ id: z.string(), name: z.string().max(120), ownerId: z.string().optional(), isDemo: z.boolean().optional() }),
  rooms: z.array(z.object({ id: z.string(), homeId: z.string(), name: z.string().max(120) })),
  walls: z.array(WallSchema),
  voiceNotes: z.array(VoiceNoteSchema),
  paths: z.array(PathSchema),
  zones: z.array(ZoneSchema),
  memoryItems: z.array(MemoryItemSchema),
});

export type Point = z.infer<typeof Point>;
export type Tag = z.infer<typeof TagSchema>;
export type Anchor = z.infer<typeof AnchorSchema>;
export type Wall = z.infer<typeof WallSchema>;
export type WallPath = z.infer<typeof PathSchema>;
export type Zone = z.infer<typeof ZoneSchema>;
export type VoiceNote = z.infer<typeof VoiceNoteSchema>;
export type MemoryFact = z.infer<typeof MemoryFactSchema>;
export type MemoryItem = z.infer<typeof MemoryItemSchema>;
export type HomeData = z.infer<typeof HomeDataSchema>;

export const LANG_NAMES: Record<string, string> = {
  "hi-IN": "Hindi",
  "od-IN": "Odia",
  "en-IN": "English",
  "bn-IN": "Bengali",
  "gu-IN": "Gujarati",
  "kn-IN": "Kannada",
  "ml-IN": "Malayalam",
  "mr-IN": "Marathi",
  "pa-IN": "Punjabi",
  "ta-IN": "Tamil",
  "te-IN": "Telugu",
};

/** All homes on this device. Each entry is one full HomeData slice. */
export const AppDataSchema = z.object({ homes: z.array(HomeDataSchema) });
export type AppData = z.infer<typeof AppDataSchema>;
