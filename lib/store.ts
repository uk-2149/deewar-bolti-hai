"use client";

import { useCallback, useEffect, useState } from "react";
import sample from "@/data/sample-home.json";
import { AppDataSchema, HomeDataSchema, type AppData, type HomeData } from "./home";
import { SAMPLE_WALL_URL } from "./photo-urls";

/** The home, its photos and its audio live in this browser's IndexedDB. */

const OLD_SAMPLE_PHOTO = /^\/?sample\//;

/**
 * Browsers that opened an earlier version still hold the old sample TV wall.
 * Swap in the new one, but only if nobody has marked or resized it: the new
 * photo is a different wall, so the owner's marks would land in the wrong
 * place. Every other wall, path and zone is left exactly as it is.
 */
function withSamplePhoto(data: HomeData): HomeData {
  if (!data.home.isDemo) return data;
  const wall = data.walls.find((w) => w.id === "wall-1");
  if (wall?.photoUrl?.startsWith("data:image/"))
    return { ...data, walls: data.walls.map((w) => (w === wall ? { ...w, photoUrl: SAMPLE_WALL_URL } : w)) };
  if (!wall || (wall.photoUrl && !OLD_SAMPLE_PHOTO.test(wall.photoUrl))) return data;

  const seed = HomeDataSchema.parse(sample);
  const [seedWall] = seed.walls;
  const seedIds = new Set([...seed.paths, ...seed.zones].map((mark) => mark.id));
  const switchboard = wall.anchors.find((a) => a.kind === "switchboard");
  const untouched =
    [...data.paths, ...data.zones].every((m) => m.wallId !== wall.id || seedIds.has(m.id)) &&
    wall.anchors.every((a) => a.kind === "switchboard" || a.kind === "floor_line") &&
    // The sample wall as it was before and after the photo changed.
    ((wall.widthCm === 360 && wall.heightCm === 300 && switchboard?.xCm === 216 && switchboard.yCm === 120) ||
      (wall.widthCm === seedWall.widthCm &&
        wall.heightCm === seedWall.heightCm &&
        switchboard?.xCm === seedWall.anchors[0].xCm &&
        switchboard.yCm === seedWall.anchors[0].yCm));
  if (!untouched) return data;

  return {
    ...data,
    walls: data.walls.map((w) => (w === wall ? { ...seedWall, photoUrl: SAMPLE_WALL_URL } : w)),
    // Marks the owner deleted stay deleted.
    zones: data.zones.map((z) => (z.wallId === wall.id ? (seed.zones.find((s) => s.id === z.id) ?? z) : z)),
    paths: data.paths.map((p) => {
      const fresh = p.wallId === wall.id && seed.paths.find((s) => s.id === p.id);
      return fresh ? { ...fresh, voiceNoteId: p.voiceNoteId } : p;
    }),
  };
}
const SEED: HomeData = (() => {
  const parsed = HomeDataSchema.parse(sample);
  return withSamplePhoto({ ...parsed, home: { ...parsed.home, isDemo: true } });
})();
const ACTIVE_KEY = "deewar-active-home";

export function setActiveHome(homeId: string) {
  try { localStorage.setItem(ACTIVE_KEY, homeId); } catch {}
}
function activeHomeId(): string | null {
  try { return localStorage.getItem(ACTIVE_KEY); } catch { return null; }
}

/** Homes this person can see: their own, the demo home, and any that arrived by QR (no owner). */
export function visibleHomes(app: AppData, username: string | undefined): HomeData[] {
  const own = app.homes.filter((h) => !h.home.isDemo && (!h.home.ownerId || h.home.ownerId === username));
  return [...own, ...app.homes.filter((h) => h.home.isDemo)];
}

/** Id for a home that came from a handover link, so it never overwrites the original. */
export const sharedHomeId = (id: string) => (id.startsWith("shared-") ? id : `shared-${id}`);

/** Loads all homes, migrating the old single-home record if present. */
async function loadApp(): Promise<AppData> {
  const savedApp = AppDataSchema.safeParse(await store("readonly", (s) => s.get("app")));
  if (savedApp.success && savedApp.data.homes.length) return { homes: savedApp.data.homes.map(withSamplePhoto) };
  const savedHome = HomeDataSchema.safeParse(await store("readonly", (s) => s.get("home")));
  const first = savedHome.success
    ? { ...savedHome.data, home: { ...savedHome.data.home, isDemo: savedHome.data.home.isDemo ?? true } }
    : SEED;
  const app = { homes: [first] };
  await store("readwrite", (s) => s.put(app, "app")).catch(() => {});
  return app;
}
const MEDIA_PREFIX = "idb:";

function store<T>(mode: IDBTransactionMode, run: (s: IDBObjectStore) => IDBRequest<T>): Promise<T> {
  return new Promise((resolve, reject) => {
    const open = indexedDB.open("deewar-bolti-hai", 1);
    open.onupgradeneeded = () => open.result.createObjectStore("kv");
    open.onerror = () => reject(open.error);
    open.onsuccess = () => {
      const db = open.result;
      const tx = db.transaction("kv", mode);
      const request = run(tx.objectStore("kv"));
      tx.oncomplete = () => {
        db.close();
        resolve(request.result);
      };
      tx.onerror = tx.onabort = () => {
        db.close();
        reject(tx.error);
      };
    };
  });
}

export const newId = (kind: string) =>
  `${kind}-${Date.now().toString(36)}${Math.random().toString(36).slice(2, 6)}`;

/** Stores a photo or recording and returns the reference to keep in the home data. */
export async function saveMedia(blob: Blob): Promise<string> {
  const ref = MEDIA_PREFIX + newId("media");
  // Safari has trouble with Blobs in IndexedDB, so store the bytes.
  const value = { type: blob.type, bytes: await blob.arrayBuffer() };
  await store("readwrite", (s) => s.put(value, ref));
  return ref;
}

/** Playable/viewable URL for a stored reference or a normal path. */
export function useMediaUrl(ref: string | undefined): string | null {
  const [loaded, setLoaded] = useState<{ ref: string; url: string } | null>(null);
  const isStored = ref?.startsWith(MEDIA_PREFIX);

  useEffect(() => {
    if (!ref || !isStored) return;
    let url: string | null = null;
    let cancelled = false;
    store("readonly", (s) => s.get(ref))
      .then((value: { type: string; bytes: ArrayBuffer } | undefined) => {
        if (cancelled || !value) return;
        url = URL.createObjectURL(new Blob([value.bytes], { type: value.type }));
        setLoaded({ ref, url });
      })
      .catch(() => {});
    return () => {
      cancelled = true;
      if (url) URL.revokeObjectURL(url);
    };
  }, [ref, isStored]);

  if (!ref) return null;
  if (!isStored) return ref;
  return loaded?.ref === ref ? loaded.url : null;
}

const SAVE_FAILED = "Phone mein save nahi ho paya. Storage khaali karo ya private mode band karo.";

/** All homes + a saver. Used by dashboard / hierarchy pages. */
export function useApp() {
  const [app, setApp] = useState<AppData | null>(null);
  const [saveError, setSaveError] = useState("");

  useEffect(() => {
    loadApp()
      .then(setApp)
      .catch(() => {
        setApp({ homes: [SEED] });
        setSaveError(SAVE_FAILED);
      });
  }, []);

  const updateApp = useCallback(async (change: (current: AppData) => AppData): Promise<boolean> => {
    try {
      const next = change(await loadApp());
      await store("readwrite", (s) => s.put(next, "app"));
      setApp(next);
      setSaveError("");
      return true;
    } catch {
      setSaveError(SAVE_FAILED);
      return false;
    }
  }, []);

  const reset = useCallback(async () => {
    await store("readwrite", (s) => s.clear()).catch(() => setSaveError(SAVE_FAILED));
    setApp({ homes: [SEED] });
  }, []);

  return { app, saveError, updateApp, reset };
}

/**
 * One home slice (active home, or the given id) with the original update
 * contract, so wall/capture/mark/ask flows keep working unchanged.
 */
export function useHome(homeId?: string) {
  const { app, saveError, updateApp, reset } = useApp();
  const data: HomeData | null = app
    ? (app.homes.find((h) => h.home.id === (homeId ?? activeHomeId())) ?? app.homes[0] ?? null)
    : null;

  const update = useCallback(
    async (change: (current: HomeData) => HomeData): Promise<boolean> => {
      const targetId = data?.home.id;
      if (!targetId) return false;
      return updateApp((current) => ({
        homes: current.homes.map((h) => (h.home.id === targetId ? change(h) : h)),
      }));
    },
    [data?.home.id, updateApp],
  );

  return { data, saveError, update, reset };
}
