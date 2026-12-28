"use client";

import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { Crumbs, Guard, TopBar } from "@/components/app-shell";
import { WallTile } from "@/components/wall-tile";
import type { HomeData } from "@/lib/home";
import { useLang } from "@/lib/i18n";
import { newId, setActiveHome, useApp } from "@/lib/store";

export default function RoomPage() {
  const { homeId, roomId } = useParams<{ homeId: string; roomId: string }>();
  return (
    <Guard>
      {(session) => <Room homeId={homeId} roomId={roomId} session={session} />}
    </Guard>
  );
}

function Room({
  homeId,
  roomId,
  session,
}: {
  homeId: string;
  roomId: string;
  session: { username: string; demo: boolean };
}) {
  const router = useRouter();
  const { t } = useLang();
  const { app, saveError, updateApp } = useApp();
  const [wallName, setWallName] = useState("");
  const [adding, setAdding] = useState(false);
  const [renaming, setRenaming] = useState(false);
  const [newName, setNewName] = useState("");

  useEffect(() => setActiveHome(homeId), [homeId]);

  if (!app) return <main className="status">{t("Kamra khul raha hai…")}</main>;
  const data = app.homes.find((h) => h.home.id === homeId);
  const room = data?.rooms.find((r) => r.id === roomId);
  if (!data || !room)
    return (
      <main>
        <TopBar session={session} />
        <p>{t("Ye kamra nahi mila.")}</p>
        <Link className="back" href={`/app/home/${homeId}`}>
          {t("← Ghar")}
        </Link>
      </main>
    );

  const walls = data.walls.filter((w) => w.roomId === roomId);
  const update = (change: (current: HomeData) => HomeData) =>
    updateApp((a) => ({
      homes: a.homes.map((h) => (h.home.id === homeId ? change(h) : h)),
    }));

  async function addWall(e: React.FormEvent) {
    e.preventDefault();
    const value = wallName.trim();
    if (!value) return;
    const wallId = newId("wall");
    const ok = await update((d) => ({
      ...d,
      walls: [
        ...d.walls,
        { id: wallId, roomId, name: value, widthCm: 360, heightCm: 300, anchors: [] },
      ],
    }));
    if (ok) router.push(`/wall/${wallId}/capture`);
  }

  return (
    <main>
      <TopBar session={session} />
      <Crumbs
        items={[
          { label: t("Mere ghar"), href: "/app" },
          { label: data.home.name, href: `/app/home/${homeId}` },
          { label: room.name },
        ]}
      />
      <header className="title">
        <h1>{room.name}</h1>
        <p>{data.home.name}</p>
      </header>
      {saveError && <div className="error">{t(saveError)}</div>}

      <section>
        <div className="heading">
          <h2>{t("Deewarein")}</h2>
          {walls.some((w) => !w.capturedAt) && <b>{t("photo baaki")}</b>}
        </div>
        {walls.length === 0 && (
          <p className="lead">
            {t(
              "Is kamre mein abhi koi deewar nahi hai. Pehli deewar jodo, phir plaster se pehle photo lo aur mistri ki awaaz save karo.",
            )}
          </p>
        )}
        <div className="tiles">
          {walls.map((w, i) => (
            <WallTile key={w.id} wall={w} index={i} room={room.name} />
          ))}
        </div>

        {adding ? (
          <form className="paper" onSubmit={addWall}>
            <label className="field">
              {t("Deewar ka naam")}
              <input
                autoFocus
                placeholder={t("Jaise “TV wall”, “Bed ke peeche wali”")}
                maxLength={120}
                value={wallName}
                onChange={(e) => setWallName(e.target.value)}
              />
            </label>
            <div className="row fill">
              <button className="btn" disabled={!wallName.trim()}>
                {t("Deewar jodo, photo lo →")}
              </button>
              <button type="button" className="btn quiet" onClick={() => setAdding(false)}>
                {t("Rehne do")}
              </button>
            </div>
          </form>
        ) : (
          <div className="row fill">
            <button type="button" className="btn dashed" onClick={() => setAdding(true)}>
              {t("+ Deewar")}
            </button>
          </div>
        )}
      </section>

      <section className="paper">
        <h2>{t("Kamre ki setting")}</h2>
        {renaming ? (
          <form
            className="row"
            onSubmit={async (e) => {
              e.preventDefault();
              if (!newName.trim()) return;
              const ok = await update((d) => ({
                ...d,
                rooms: d.rooms.map((r) => (r.id === roomId ? { ...r, name: newName.trim() } : r)),
              }));
              if (ok) setRenaming(false);
            }}
          >
            <input
              autoFocus
              className="grow"
              maxLength={120}
              value={newName}
              onChange={(e) => setNewName(e.target.value)}
              aria-label={t("Kamre ka naya naam")}
            />
            <button className="btn">{t("Save")}</button>
            <button type="button" className="btn quiet" onClick={() => setRenaming(false)}>
              {t("Rehne do")}
            </button>
          </form>
        ) : (
          <div className="row">
            <button
              type="button"
              className="btn quiet"
              onClick={() => {
                setNewName(room.name);
                setRenaming(true);
              }}
            >
              {t("Naam badlo")}
            </button>
            <button
              type="button"
              className="link"
              onClick={async () => {
                if (
                  !confirm(t("“{name}” aur uski deewarein mit jayengi. Pakka?", { name: room.name }))
                )
                  return;
                const wallIds = new Set(walls.map((w) => w.id));
                const ok = await update((d) => ({
                  ...d,
                  rooms: d.rooms.filter((r) => r.id !== roomId),
                  walls: d.walls.filter((w) => w.roomId !== roomId),
                  voiceNotes: d.voiceNotes.filter((n) => !wallIds.has(n.wallId)),
                  paths: d.paths.filter((p) => !wallIds.has(p.wallId)),
                  zones: d.zones.filter((z) => !wallIds.has(z.wallId)),
                }));
                if (ok) router.push(`/app/home/${homeId}`);
              }}
            >
              {t("Kamra hatao")}
            </button>
          </div>
        )}
      </section>
    </main>
  );
}
