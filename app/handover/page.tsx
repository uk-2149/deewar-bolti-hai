"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import QRCode from "qrcode";
import { MAX_SHARE_BYTES, encodeShare, shareUrlFor } from "@/lib/share";
import { useHome } from "@/lib/store";

/**
 * Handover sticker: print this QR and stick it inside the main switchboard.
 *
 * The QR is not just this site's address — the whole house travels inside the
 * link's fragment (lib/share.ts), so a phone that has never seen this house
 * scans it and opens the same rooms, walls, zones, paths and transcripts.
 * No account, no server, no upload.
 */
export default function HandoverPage() {
  const { data } = useHome();
  const [qr, setQr] = useState<string | null>(null);
  const [url, setUrl] = useState("");
  const [bytes, setBytes] = useState(0);
  const [problem, setProblem] = useState("");
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (!data) return;
    const encoded = encodeShare(data);
    if (!encoded.ok) {
      setBytes(encoded.bytes);
      setProblem(encoded.message);
      setUrl("");
      setQr(null);
      return;
    }
    const link = shareUrlFor(window.location.origin, encoded.payload);
    setBytes(encoded.bytes);
    setProblem("");
    setUrl(link);
    QRCode.toDataURL(link, {
      width: 640,
      margin: 2,
      // Level L keeps the house payload inside the QR's capacity.
      errorCorrectionLevel: "L",
      color: { dark: "#1d2a5f", light: "#ffffff" },
    })
      .then(setQr)
      .catch(() => {
        setQr(null);
        setProblem("QR ban nahi paya. Page reload karke dobara dekho.");
      });
  }, [data]);

  async function copy() {
    try {
      await navigator.clipboard.writeText(url);
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
    } catch {
      setProblem("Link copy nahi hua. Browser ne clipboard rok diya — link select karke copy karo.");
    }
  }

  if (!data) return <main className="status">Ghar khul raha hai…</main>;

  return (
    <main>
      <Link className="back" href="/">
        ← Ghar
      </Link>
      <header className="hero">
        <h1 lang="hi">घर सौंपो</h1>
        <p>Switchboard ke andar chipka do. Saalon baad bhi deewar bolegi.</p>
      </header>

      {problem && (
        <div className="error" role="alert">
          <b>Sticker nahi ban paya.</b>
          <p className="small">{problem}</p>
          <p className="small">
            {bytes > 0 && `${bytes} / ${MAX_SHARE_BYTES} bytes. `}
            Is phone ka ghar safe hai — kuch delete nahi hua.
          </p>
        </div>
      )}

      {qr && (
        <section className="paper qr-card">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={qr} alt="QR code — scan karke ghar se poochho" width={320} height={320} />
          <strong>Scan karo, ghar se poochho</strong>
          <span className="small">
            Pipe kahan hai? Main valve? Paint code? Mistri ki awaaz mein jawab milega.
          </span>
          <span className="small">
            QR mein poora ghar hai — {data.walls.length} deewar, {data.paths.length} nishaan,{" "}
            {data.memoryItems.length} yaad. Koi account nahi, koi server nahi.
          </span>
        </section>
      )}

      <div className="row fill">
        <button type="button" className="btn" onClick={() => window.print()} disabled={!qr}>
          Sticker print karo
        </button>
        {url && (
          <button type="button" className="btn quiet" onClick={() => void copy()}>
            {copied ? "Copy ho gaya" : "Link copy karo"}
          </button>
        )}
      </div>

      {url && (
        <p className="small">
          {bytes} / {MAX_SHARE_BYTES} bytes ·{" "}
          <a href={url}>Link khol ke dekho</a> — doosre phone par wahi ghar khulega.
        </p>
      )}

      <p className="lead">
        Builder handover par ye sticker har ghar ke switchboard mein lagaye — naya malik scan kare,
        deewar khud bata degi kahan drill karna hai aur kahan nahi.
      </p>
      <p className="small">
        Photo aur awaaz jo is phone par record hui, link mein nahi jaati — baaki poora naqsha jaata hai.
      </p>
    </main>
  );
}
