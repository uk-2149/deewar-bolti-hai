"use client";

import { useCallback, useEffect, useState } from "react";
import sample from "@/data/sample-home.json";
import { AppDataSchema, HomeDataSchema, type AppData, type HomeData } from "./home";
import { SAMPLE_WALL_PHOTO } from "./sample-wall-photo";

/** The home, its photos and its audio live in this browser's IndexedDB. */

/** Demo TV wall uses the realistic sample photo (geometry in sample-home.json is aligned to it). */
function withSamplePhoto(data: HomeData): HomeData {
  if (!data.home.isDemo) return data;
  const demoWall = data.walls.find((w) => w.id === "wall-1");
  if (!demoWall || (demoWall.photoUrl && !demoWall.photoUrl.startsWith("/sample/"))) return data;
  const seed = HomeDataSchema.parse(sample);
  return {
    ...data,
    walls: data.walls.map((w) =>
      w.id === "wall-1" && (!w.photoUrl || w.photoUrl.startsWith("/sample/"))
        ? { ...seed.walls[0], photoUrl: SAMPLE_WALL_PHOTO }
        : w,
    ),
    zones: data.zones.some((z) => z.wallId === "wall-1") ? seed.zones : data.zones,
    paths: data.paths.some((p) => p.wallId === "wall-1") ? seed.paths : data.paths,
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
