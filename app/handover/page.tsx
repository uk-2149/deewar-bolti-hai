"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import QRCode from "qrcode";
import { useSession } from "@/components/app-shell";
import { useLang } from "@/lib/i18n";
import { encodeShare, shareUrlFor } from "@/lib/share";
import { useApp, useHome, visibleHomes } from "@/lib/store";

type Sticker = { homeId: string; qr: string; url: string };

/**
 * Handover sticker: print this QR and stick it inside the main switchboard.
 * The whole house travels inside the link (lib/share.ts), so a phone that has
 * never seen it opens the same rooms, walls, zones and transcripts: no
 * account, no server, no upload.
 */
export default function HandoverPage() {
  const { t } = useLang();
  const session = useSession();
  const { app } = useApp();
  const { data: lastOpened } = useHome();
  const [picked, setPicked] = useState("");
  const [sticker, setSticker] = useState<Sticker | null>(null);
  const [problem, setProblem] = useState("");
  const [copied, setCopied] = useState(false);

  const homes = app ? visibleHomes(app, session?.username) : [];
  const home = homes.find((h) => h.home.id === (picked || lastOpened?.home.id)) ?? homes[0];

  useEffect(() => {
    if (!home) return;
    let cancelled = false;
    setSticker(null);
    setProblem("");
    setCopied(false);
    (async () => {
      const encoded = await encodeShare(home);
      if (cancelled) return;
      if (!encoded.ok) return setProblem(encoded.message);
      const url = shareUrlFor(window.location.origin, encoded.payload);
      const qr = await QRCode.toDataURL(url, {
        width: 960,
        margin: 4,
        errorCorrectionLevel: "L", // fewest, largest dots for this much data
        color: { dark: "#1d2a5f", light: "#ffffff" },
      });
      if (!cancelled) setSticker({ homeId: home.home.id, qr, url });
    })().catch(() => {
      if (!cancelled) setProblem("QR nahi ban paya. Page reload karke dobara dekho.");
    });
    return () => {
      cancelled = true;
    };
    // `homes` is rebuilt on every render; the home objects inside it are not.
  }, [home]);

  async function copy() {
    if (!sticker) return;
    try {
      await navigator.clipboard.writeText(sticker.url);
      setCopied(true);
    } catch {
      setProblem("Link copy nahi hua. Browser ne rok diya.");
    }
  }

  return (
    <main>
      <Link className="back" href="/app">
        {t("← Ghar")}
      </Link>
      <header className="hero">
        <h1 lang="hi">{t("घर सौंपो")}</h1>
        <p>{t("Switchboard ke andar chipka do. Saalon baad bhi deewar bolegi.")}</p>
      </header>

      {homes.length > 1 && home && (
        <label className="field no-print">
          {t("Kaunsa ghar?")}
          <select value={home.home.id} onChange={(e) => setPicked(e.target.value)}>
            {homes.map((h) => (
              <option key={h.home.id} value={h.home.id}>
                {h.home.name}
              </option>
            ))}
          </select>
        </label>
      )}
      {problem && (
        <div className="error" role="alert">
          {t(problem)}
        </div>
      )}

      {!(problem && !sticker) && (
        <section className="paper qr-card">
          {sticker && home ? (
            <>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={sticker.qr} alt={t("QR code — scan karke ghar se poochho")} width={480} height={480} />
              <strong>{home.home.name}</strong>
              <span>{t("Scan karo, ghar se poochho")}</span>
              <span className="small">
                {t("QR mein yeh ghar hai: {walls} deewar, {paths} pipe/wire, {memory} yaadein.", {
                  walls: home.walls.length,
                  paths: home.paths.length,
                  memory: home.memoryItems.length,
                })}
              </span>
            </>
          ) : (
            <p className="status">{t("QR ban raha hai…")}</p>
          )}
        </section>
      )}

      <div className="row fill">
        <button type="button" className="btn" onClick={() => window.print()} disabled={!sticker}>
          {t("Sticker print karo")}
        </button>
        <button type="button" className="btn quiet" onClick={() => void copy()} disabled={!sticker}>
          {copied ? t("Copy ho gaya") : t("Link copy karo")}
        </button>
      </div>
      <p className="lead">
        {t(
          "Builder handover par ye sticker har ghar ke switchboard mein lagaye — naya malik scan kare, deewar khud bata degi kahan drill karna hai aur kahan nahi.",
        )}
      </p>
      <p className="small no-print">
        {t(
          "Is phone par li gayi photo aur recording QR mein nahi jaati. Naksha, likhi hui baat aur yaadein jaati hain. Jo scan karega woh ghar ka naksha dekh sakta hai.",
        )}
      </p>
    </main>
  );
}
