"use client";

import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { AskPanel } from "@/components/ask-panel";
import { Crumbs, Guard, TopBar } from "@/components/app-shell";
import { MemoryCard } from "@/components/memory-card";
import { WallThumb } from "@/components/wall-thumb";
import type { HomeData } from "@/lib/home";
import { useLang } from "@/lib/i18n";
import { SAMPLE_WALL_URL } from "@/lib/photo-urls";
import { newId, setActiveHome, useApp } from "@/lib/store";

export default function HomePage() {
  const { homeId } = useParams<{ homeId: string }>();
  return <Guard>{(session) => <Home homeId={homeId} session={session} />}</Guard>;
}

function Home({
  homeId,
  session,
}: {
  homeId: string;
  session: { username: string; demo: boolean };
}) {
  const router = useRouter();
  const { t } = useLang();
  const { app, saveError, updateApp } = useApp();
  const [roomName, setRoomName] = useState("");
  const [addingRoom, setAddingRoom] = useState(false);
  const [renaming, setRenaming] = useState(false);
  const [newName, setNewName] = useState("");

  useEffect(() => setActiveHome(homeId), [homeId]);

  if (!app) return <main className="status">{t("Ghar khul raha hai…")}</main>;
  const data = app.homes.find((h) => h.home.id === homeId);
  if (!data)
    return (
      <main>
        <TopBar session={session} />
        <p>{t("Ye ghar nahi mila.")}</p>
        <Link className="back" href="/app">
          {t("← Mere ghar")}
        </Link>
      </main>
    );

  const update = (change: (current: HomeData) => HomeData) =>
    updateApp((a) => ({
      homes: a.homes.map((h) => (h.home.id === homeId ? change(h) : h)),
    }));

  const missing = data.walls.filter((w) => !w.capturedAt).length;

  async function addRoom(e: React.FormEvent) {
    e.preventDefault();
    const value = roomName.trim();
    if (!value) return;
    const roomId = newId("room");
    const ok = await update((d) => ({
      ...d,
      rooms: [...d.rooms, { id: roomId, homeId, name: value }],
    }));
    if (ok) router.push(`/app/home/${homeId}/room/${roomId}`);
  }

  return (
    <main className="home-page">
      <div className="home-top">
        <Crumbs items={[{ label: t("Mere ghar"), href: "/app" }, { label: data.home.name }]} />
        <TopBar session={session} />
      </div>
      <header className="home-head">
        <div className="home-title">
          <h1>{data.home.name}</h1>
          {data.home.isDemo && <span className="pill">{t("Demo ghar")}</span>}
        </div>
        <dl className="home-stats">
          <div><dt>{t("Kamre")}</dt><dd>{data.rooms.length}</dd></div>
          <div><dt>{t("Deewarein")}</dt><dd>{data.walls.length}</dd></div>
          <div><dt>{t("photo baaki")}</dt><dd>{missing}</dd></div>
          <div><dt>{t("Yaadein")}</dt><dd>{data.memoryItems.length}</dd></div>
        </dl>
      </header>
      {saveError && <div className="error">{t(saveError)}</div>}

      <div className="home-grid">
      <div className="home-main">
      <AskPanel
        data={data}
        wallId={null}
        tapCm={null}
        examples={[t("Main valve kahan hai?"), t("Paint code kya hai?"), t("Pipe kahan hai?")]}
      />
      <MemoryCard data={data} update={update} />
      </div>

      <section className="rooms-panel">
        <div className="heading">
          <h2>{t("Kamre")}</h2>
          {missing > 0 && <b>{t("{count} photo baaki", { count: missing })}</b>}
        </div>
        {data.rooms.length === 0 && (
          <p className="lead">{t("Abhi koi kamra nahi hai. Pehla kamra jodo — jaise Living room.")}</p>
        )}
        <div className="tiles">
          {data.rooms.map((r) => {
            const walls = data.walls.filter((w) => w.roomId === r.id);
            const pending = walls.filter((w) => !w.capturedAt).length;
            return (
              <Link key={r.id} className="wall-tile" href={`/app/home/${homeId}/room/${r.id}`}>
                {(() => { const ph = walls.find((w) => w.photoUrl && !w.photoUrl.startsWith("/sample/"))?.photoUrl; return (
                  <span className={ph ? "room-cover" : "room-cover pending"}>
                    {ph ? <WallThumb photoUrl={ph} /> : <img className="wall-thumb" src={SAMPLE_WALL_URL} loading="lazy" decoding="async" alt="" />}
                    {!ph && (
                      <span className="pending-cover-label">
                        <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 7h3l2-2h6l2 2h3v12H4z" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round"/><circle cx="12" cy="13" r="3.2" fill="none" stroke="currentColor" strokeWidth="1.8"/></svg>
                        {t("photo baaki")}
                      </span>
                    )}
                  </span>
                ); })()}
                <span className="wall-tile-text">
                  <span className="small">
                    {t(walls.length === 1 ? "{count} deewar" : "{count} deewarein", {
                      count: walls.length,
                    })}
                  </span>
                  <strong>{r.name}</strong>
                  <span className={pending > 0 ? "pill warn" : "pill ok"}>{pending > 0 ? t("{count} photo baaki", { count: pending }) : t("Deewarein dekho →")}</span>
                </span>
              </Link>
            );
          })}
          {!addingRoom && (
            <button type="button" className="room-add" onClick={() => setAddingRoom(true)}>
              <span aria-hidden>+</span>{t("Kamra jodo")}
            </button>
          )}
        </div>

        {data.walls.length > 0 && (
          <div className="walls-mini">
            <h3>{t("Deewarein")}</h3>
            <ul>
              {data.walls.map((w) => (
                <li key={w.id}>
                  <Link href={`/wall/${w.id}`}>
                    <span className="walls-mini-name">{w.name}</span>
                    <span className="walls-mini-room">{data.rooms.find((r) => r.id === w.roomId)?.name}</span>
                    <span className={w.capturedAt ? "pill ok" : "pill warn"}>{w.capturedAt ? t("Photo hai") : t("photo baaki")}</span>
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        )}

        {addingRoom ? (
          <form className="paper" onSubmit={addRoom}>
            <label className="field">
              {t("Kamre ka naam")}
              <input
                autoFocus
                placeholder={t("Jaise “Kitchen”, “Bedroom”")}
                maxLength={120}
                value={roomName}
                onChange={(e) => setRoomName(e.target.value)}
              />
            </label>
            <div className="row fill">
              <button className="btn" disabled={!roomName.trim()}>
                {t("Kamra jodo")}
              </button>
              <button type="button" className="btn quiet" onClick={() => setAddingRoom(false)}>
                {t("Rehne do")}
              </button>
            </div>
          </form>
        ) : null}
      </section>
      </div>

      <section className="paper settings-card">
        <h2>{t("Ghar ki setting")}</h2>
        {renaming ? (
          <form
            className="row"
            onSubmit={async (e) => {
              e.preventDefault();
              if (!newName.trim()) return;
              if (await update((d) => ({ ...d, home: { ...d.home, name: newName.trim() } })))
                setRenaming(false);
            }}
          >
            <input
              autoFocus
              className="grow"
              maxLength={120}
              value={newName}
              onChange={(e) => setNewName(e.target.value)}
              aria-label={t("Ghar ka naya naam")}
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
                setNewName(data.home.name);
                setRenaming(true);
              }}
            >
              {t("Naam badlo")}
            </button>
            {!data.home.isDemo && (
              <button
                type="button"
                className="link"
                onClick={async () => {
                  if (
                    !confirm(
                      t("“{name}” aur uski saari deewarein mit jayengi. Pakka?", {
                        name: data.home.name,
                      }),
                    )
                  )
                    return;
                  if (await updateApp((a) => ({ homes: a.homes.filter((h) => h.home.id !== homeId) })))
                    router.push("/app");
                }}
              >
                {t("Ghar hatao")}
              </button>
            )}
          </div>
        )}
      </section>
    </main>
  );
}
