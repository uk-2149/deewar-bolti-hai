"use client";

import { useCallback, useEffect, useState } from "react";
import sample from "@/data/sample-home.json";
import { HomeDataSchema, type HomeData } from "./home";
import { decodeShare, readShareHash } from "./share";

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

/* ---------- a house arriving in a handover link (lib/share.ts) ---------- */

type Incoming = { kind: "none" } | { kind: "bad"; message: string } | { kind: "ok"; data: HomeData };

/** Read once per page load: the hash is the same on every hook call. */
let claimed: Incoming | null = null;
/** Set the moment a link's house is written, so a re-mount cannot re-import it. */
let adopted = false;

function incoming(): Incoming {
  if (claimed) return claimed;
  if (typeof window === "undefined") return { kind: "none" };
  const payload = readShareHash(window.location.hash);
  if (!payload) {
    claimed = { kind: "none" };
    return claimed;
  }
  const decoded = decodeShare(payload);
  claimed = decoded.ok
    ? { kind: "ok", data: decoded.data }
    : { kind: "bad", message: decoded.message };
  return claimed;
}

/** Drops the payload from the address bar so a reload does not re-import it. */
function dropHash() {
  if (typeof window === "undefined" || !window.location.hash) return;
  window.history.replaceState(null, "", window.location.pathname + window.location.search);
}

export type ImportState = {
  /** A house arrived in the link and this phone already had one: waiting for the owner's OK. */
  pending: HomeData | null;
  /** A house from the link was saved into this phone on load. */
  adopted: boolean;
  /** The link was there but unusable; the phone's own house is untouched. */
  error: string;
};

export function useHome() {
  const [data, setData] = useState<HomeData | null>(null);
  const [saveError, setSaveError] = useState("");
  const [pending, setPending] = useState<HomeData | null>(null);
  const [fromLink, setFromLink] = useState(false);
  const [importError, setImportError] = useState("");

  useEffect(() => {
    let cancelled = false;
    const link = incoming();

    // Already taken from the link earlier in this page's life: show it.
    if (link.kind === "ok" && adopted) {
      setData(link.data);
      setFromLink(true);
      return;
    }

    store("readonly", (s) => s.get("home"))
      .then(async (saved) => {
        if (cancelled) return;
        const stored = HomeDataSchema.safeParse(saved);

        if (link.kind === "ok") {
          if (stored.success) {
            // Never replace a house that is already on this phone without asking.
            setPending(link.data);
            setData(stored.data);
            return;
          }
          adopted = true;
          setData(link.data);
          setFromLink(true);
          dropHash();
          try {
            await store("readwrite", (s) => s.put(link.data, "home"));
          } catch {
            if (!cancelled) setSaveError(SAVE_FAILED);
          }
          return;
        }

        if (link.kind === "bad" && !cancelled) setImportError(link.message);

        if (saved === undefined) return setData(SEED);
        if (stored.success) return setData(stored.data);
        setData(SEED);
        setSaveError("Purana data khul nahi raha, isliye sample ghar dikh raha hai.");
      })
      .catch(() => {
        if (cancelled) return;
        if (link.kind === "ok") {
          // Storage is unusable, but the link's house can still be shown.
          setData(link.data);
          setFromLink(true);
          return;
        }
        setData(SEED);
        setSaveError(SAVE_FAILED);
      });

    return () => {
      cancelled = true;
    };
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

  /** Opens the house that came in the link, replacing this phone's copy. */
  const acceptImport = useCallback(async () => {
    if (!pending) return;
    try {
      await store("readwrite", (s) => s.put(pending, "home"));
      setData(pending);
      setPending(null);
      setFromLink(true);
      setImportError("");
      dropHash();
    } catch {
      setSaveError(SAVE_FAILED);
    }
  }, [pending]);

  /** Keeps this phone's house and forgets the link. */
  const dismissImport = useCallback(() => {
    setPending(null);
    setImportError("");
    dropHash();
  }, []);

  const importState: ImportState = { pending, adopted: fromLink, error: importError };

  return { data, saveError, update, reset, importState, acceptImport, dismissImport };
}
