"use client";

import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { currentSession, enterDemo } from "@/lib/auth";
import type { HomeData } from "@/lib/home";
import { useLang } from "@/lib/i18n";
import { decodeShare, readShareHash } from "@/lib/share";
import { setActiveHome, sharedHomeId, useApp } from "@/lib/store";

/** Drops the house from the address bar, so a reload does not offer it again. */
function dropHash() {
  window.history.replaceState(null, "", window.location.pathname + window.location.search);
}

/**
 * Shown when someone scans a handover sticker (lib/share.ts). The house is
 * added next to the homes already on this phone and never replaces one of
 * them, unless it is the same house scanned again; then it says so first.
 * A link that cannot be read must never look like a house that opened.
 */
export function ImportNotice() {
  const router = useRouter();
  const { t } = useLang();
  const { app, saveError, updateApp } = useApp();
  const [house, setHouse] = useState<HomeData | null>(null);
  const [error, setError] = useState("");

  useEffect(() => {
    let run = 0;
    async function read() {
      const current = ++run;
      const payload = readShareHash(window.location.hash);
      if (payload === null) return;
      const result = await decodeShare(payload);
      if (current !== run) return;
      setHouse(result.ok ? result.data : null);
      setError(result.ok ? "" : result.message);
    }
    void read();
    // Scanning again while this page is open only changes the hash.
    window.addEventListener("hashchange", read);
    return () => {
      run = -1;
      window.removeEventListener("hashchange", read);
    };
  }, []);

  function dismiss() {
    dropHash();
    setHouse(null);
    setError("");
  }

  if (error) {
    return (
      <div className="error" role="alert">
        <b>{t("Link se ghar nahi khula.")}</b>
        <p className="small">{t(error)}</p>
        <button type="button" className="link" onClick={dismiss}>
          {t("Theek hai")}
        </button>
      </div>
    );
  }
  if (!house || !app) return null;

  const id = sharedHomeId(house.home.id);
  const again = app.homes.some((h) => h.home.id === id);

  async function open() {
    if (!house) return;
    const added: HomeData = {
      ...house,
      home: { id, name: house.home.name },
      rooms: house.rooms.map((r) => ({ ...r, homeId: id })),
      memoryItems: house.memoryItems.map((m) => ({ ...m, homeId: id })),
    };
    const saved = await updateApp((a) => ({
      homes: again ? a.homes.map((h) => (h.home.id === id ? added : h)) : [...a.homes, added],
    }));
    if (!saved) return;
    setActiveHome(id);
    if (!currentSession()) enterDemo(); // the new owner needs no account
    router.push(`/app/home/${id}`); // also leaves the hash behind
  }

  return (
    <div className="paper import-note" role="status">
      <b>{t("Is QR mein ek ghar hai: “{name}”", { name: house.home.name })}</b>
      <p className="small">
        {t("{walls} deewar, {paths} pipe/wire, {memory} yaadein.", {
          walls: house.walls.length,
          paths: house.paths.length,
          memory: house.memoryItems.length,
        })}{" "}
        {again
          ? t("Yeh ghar is phone mein pehle se hai. Dobara khologe toh is phone mein kiye badlaav hat jayenge.")
          : t("Is phone ke baaki ghar waise hi rahenge.")}
      </p>
      {saveError && <p className="error">{t(saveError)}</p>}
      <div className="row fill">
        <button type="button" className="btn" onClick={() => void open()}>
          {t("Ye ghar kholo")}
        </button>
        <button type="button" className="btn quiet" onClick={dismiss}>
          {t("Rehne do")}
        </button>
      </div>
    </div>
  );
}
