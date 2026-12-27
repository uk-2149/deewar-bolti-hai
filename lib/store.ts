"use client";

import { useCallback, useEffect, useState } from "react";
import sample from "@/data/sample-home.json";
import { HomeDataSchema, type HomeData } from "./home";

/** The home, its photos and its audio live in this browser's IndexedDB. */

const SEED = HomeDataSchema.parse(sample);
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

export function useHome() {
  const [data, setData] = useState<HomeData | null>(null);
  const [saveError, setSaveError] = useState("");

  useEffect(() => {
    store("readonly", (s) => s.get("home"))
      .then((saved) => {
        if (saved === undefined) return setData(SEED);
        const parsed = HomeDataSchema.safeParse(saved);
        if (parsed.success) return setData(parsed.data);
        setData(SEED);
        setSaveError("Purana data khul nahi raha, isliye sample ghar dikh raha hai.");
      })
      .catch(() => {
        setData(SEED);
        setSaveError(SAVE_FAILED);
      });
  }, []);

  /** Applies a change and saves it. Resolves to false if saving failed. */
  const update = useCallback(async (change: (current: HomeData) => HomeData): Promise<boolean> => {
    try {
      // Re-read, so a change never starts from a stale copy.
      const saved = HomeDataSchema.safeParse(await store("readonly", (s) => s.get("home")));
      const next = change(saved.success ? saved.data : SEED);
      await store("readwrite", (s) => s.put(next, "home"));
      setData(next);
      setSaveError("");
      return true;
    } catch {
      setSaveError(SAVE_FAILED);
      return false;
    }
  }, []);

  const reset = useCallback(async () => {
    await store("readwrite", (s) => s.clear()).catch(() => setSaveError(SAVE_FAILED));
    setData(SEED);
  }, []);

  return { data, saveError, update, reset };
}
