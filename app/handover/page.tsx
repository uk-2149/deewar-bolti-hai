"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import QRCode from "qrcode";
import { useLang } from "@/lib/i18n";

/**
 * Handover sticker: print this QR and stick it inside the main switchboard.
 * Whoever owns the house next scans it and the house answers — no account,
 * no app install. The QR points at this deployment's home page.
 */
export default function HandoverPage() {
  const { t } = useLang();
  const [qr, setQr] = useState<string | null>(null);
  const [url, setUrl] = useState("");

  useEffect(() => {
    const target = window.location.origin + "/";
    setUrl(target);
    QRCode.toDataURL(target, { width: 640, margin: 2, color: { dark: "#1d2a5f", light: "#ffffff" } })
      .then(setQr)
      .catch(() => setQr(null));
  }, []);

  return (
    <main>
      <Link className="back" href="/app">
        {t("← Ghar")}
      </Link>
      <header className="hero">
        <h1 lang="hi">{t("घर सौंपो")}</h1>
        <p>{t("Switchboard ke andar chipka do. Saalon baad bhi deewar bolegi.")}</p>
      </header>

      <section className="paper qr-card">
        {qr ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={qr} alt={t("QR code — scan karke ghar se poochho")} width={320} height={320} />
        ) : (
          <p className="status">{t("QR ban raha hai…")}</p>
        )}
        <strong>{t("Scan karo, ghar se poochho")}</strong>
        <span className="small">
          {t("Pipe kahan hai? Main valve? Paint code? Mistri ki awaaz mein jawab milega.")}
        </span>
        {url && <span className="small">{url}</span>}
      </section>

      <div className="row fill">
        <button type="button" className="btn" onClick={() => window.print()}>
          {t("Sticker print karo")}
        </button>
      </div>
      <p className="lead">
        {t(
          "Builder handover par ye sticker har ghar ke switchboard mein lagaye — naya malik scan kare, deewar khud bata degi kahan drill karna hai aur kahan nahi.",
        )}
      </p>
    </main>
  );
}
