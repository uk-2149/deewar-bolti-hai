"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { useState } from "react";
import { AskPanel } from "@/components/ask-panel";
import { WallView } from "@/components/wall-view";
import type { Point } from "@/lib/home";
import { useLang } from "@/lib/i18n";
import { useHome } from "@/lib/store";

export default function WallPage() {
  const { wallId } = useParams<{ wallId: string }>();
  const { data, saveError } = useHome();
  const { t } = useLang();
  const [tapCm, setTapCm] = useState<Point | null>(null);
  const [showZones, setShowZones] = useState(true);

  if (!data) return <main className="status">{t("Deewar khul rahi hai…")}</main>;
  const wall = data.walls.find((w) => w.id === wallId);
  if (!wall) {
    return (
      <main>
        <p>{t("Yeh deewar nahi mili.")}</p>
        <Link className="back" href="/app">{t("← Mere ghar")}</Link>
      </main>
    );
  }
  const room = data.rooms.find((r) => r.id === wall.roomId);
  const notes = data.voiceNotes.filter((n) => n.wallId === wall.id);

  return (
    <main>
      <nav className="crumbs" aria-label={t("Breadcrumb")} style={{ marginTop: 16 }}>
        <span><Link href="/app">{t("Mere ghar")}</Link></span>
        <span aria-hidden> › </span>
        <span><Link href={`/app/home/${data.home.id}`}>{data.home.name}</Link></span>
        {room && (<><span aria-hidden> › </span><span><Link href={`/app/home/${data.home.id}/room/${room.id}`}>{room.name}</Link></span></>)}
        <span aria-hidden> › </span>
        <span><b>{wall.name}</b></span>
      </nav>
      <header className="title">
        <h1>{wall.name}</h1>
        <p>{room?.name}</p>
      </header>
      {saveError && <div className="error">{t(saveError)}</div>}

      <section>
        <WallView wall={wall} data={data} showZones={showZones} tapCm={tapCm} onTap={setTapCm} />
        <p className="lead">
          {tapCm
            ? t("Jagah chun li. Ab poochho: “Yahan TV laga sakta hoon?”")
            : t("Jahan drill karna hai, photo pe wahan tap karo.")}
        </p>
        <p className="small">
          {t(
            "Lal = pipe/wire + kam se kam 10 cm margin. Hara = khali mark kiya hua. Baaki jagah ka pata nahi. Yeh andaaza hai, guarantee nahi.",
          )}
        </p>
        <div className="row fill">
          <button type="button" className="btn quiet" onClick={() => setShowZones(!showZones)}>
            {showZones ? t("Zones chhupao") : t("Zones dikhao")}
          </button>
          {tapCm && (
            <button type="button" className="btn quiet" onClick={() => setTapCm(null)}>
              {t("Nishaan hatao")}
            </button>
          )}
          <Link className="btn quiet" href={`/wall/${wall.id}/mark`}>
            {t("Pipe/wire mark karo")}
          </Link>
          <Link className="btn quiet" href={`/wall/${wall.id}/capture`}>
            {t("Photo aur awaaz")}
          </Link>
        </div>
      </section>

      <AskPanel
        data={data}
        wallId={wall.id}
        tapCm={tapCm}
        examples={[t("Yahan TV laga sakta hoon?"), t("Pipe kahan hai?")]}
        notes={notes}
        onAnswer={() => setShowZones(true)}
      />
    </main>
  );
}
