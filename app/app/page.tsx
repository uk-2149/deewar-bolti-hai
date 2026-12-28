"use client";

import Link from "next/link";
import { useState } from "react";
import { Guard, TopBar } from "@/components/app-shell";
import type { HomeData } from "@/lib/home";
import { useLang } from "@/lib/i18n";
import { newId, setActiveHome, useApp } from "@/lib/store";

function emptyHome(name: string, ownerId: string): HomeData {
  const homeId = newId("home");
  return {
    home: { id: homeId, name, ownerId },
    rooms: [],
    walls: [],
    voiceNotes: [],
    paths: [],
    zones: [],
    memoryItems: [],
  };
}

export default function DashboardPage() {
  return (
    <Guard>
      {(session) => <Dashboard username={session.username} demo={session.demo} />}
    </Guard>
  );
}

function Dashboard({ username, demo }: { username: string; demo: boolean }) {
  const { t } = useLang();
  const { app, saveError, updateApp, reset } = useApp();
  const [name, setName] = useState("");
  const [adding, setAdding] = useState(false);

  if (!app) return <main className="status">{t("Ghar khul raha hai…")}</main>;
  // Demo session sees the demo home; an account sees its own homes + demo.
  const mine = app.homes.filter((h) => h.home.ownerId === username);
  const demoHomes = app.homes.filter((h) => h.home.isDemo);
  const shown = demo ? demoHomes : [...mine, ...demoHomes];

  async function addHome(e: React.FormEvent) {
    e.preventDefault();
    const value = name.trim();
    if (!value) return;
    const home = emptyHome(value, username);
    if (await updateApp((a) => ({ homes: [...a.homes, home] }))) {
      setName("");
      setAdding(false);
      setActiveHome(home.home.id);
    }
  }

  return (
    <main>
      <TopBar session={{ username, demo }} />
      <header className="hero" style={{ paddingTop: 8 }}>
        <h1>{demo ? t("Demo ghar") : t("Mere ghar")}</h1>
        <p>
          {demo
            ? t("Ye sample ghar hai — kholo, deewar se poochho, drill ka jawab suno.")
            : t("Har ghar ki apni yaaddaasht. Kamra jodo, deewar jodo, mistri ki awaaz save karo.")}
        </p>
      </header>
      {saveError && <div className="error">{t(saveError)}</div>}

      <section>
        <div className="tiles">
          {shown.map((h) => {
            const missing = h.walls.filter((w) => !w.capturedAt).length;
            return (
              <Link
                key={h.home.id}
                className="wall-tile"
                href={`/app/home/${h.home.id}`}
                onClick={() => setActiveHome(h.home.id)}
              >
                {(() => { const ph = h.walls.find((w) => w.photoUrl && !w.photoUrl.startsWith("/sample/"))?.photoUrl; return ph ? <img className="wall-thumb" src={ph} alt="" /> : <div className="bricks" />; })()}
                <span className="wall-tile-text">
                  <span className="small">
                    {h.home.isDemo ? t("Demo ghar") : t("Mera ghar")} ·{" "}
                    {t(h.rooms.length === 1 ? "{count} kamra" : "{count} kamre", {
                      count: h.rooms.length,
                    })}{" "}
                    ·{" "}
                    {t(h.walls.length === 1 ? "{count} deewar" : "{count} deewarein", {
                      count: h.walls.length,
                    })}
                  </span>
                  <strong>{h.home.name}</strong>
                  <b>{missing > 0 ? t("{count} photo baaki →", { count: missing }) : t("Kholo →")}</b>
                </span>
              </Link>
            );
          })}
        </div>

        {!demo &&
          (adding ? (
            <form className="paper" onSubmit={addHome}>
              <label className="field">
                {t("Ghar ka naam")}
                <input
                  autoFocus
                  placeholder={t("Jaise “Top floor”, “Maa ka ghar”")}
                  maxLength={120}
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                />
              </label>
              <div className="row fill">
                <button className="btn" disabled={!name.trim()}>
                  {t("Ghar jodo")}
                </button>
                <button type="button" className="btn quiet" onClick={() => setAdding(false)}>
                  {t("Rehne do")}
                </button>
              </div>
            </form>
          ) : (
            <div className="row fill">
              <button type="button" className="btn dashed" onClick={() => setAdding(true)}>
                {t("+ Naya ghar")}
              </button>
            </div>
          ))}
        {demo && (
          <p className="lead">
            {t("Apna ghar banana hai?")} <Link href="/signup">{t("Account banao")}</Link>{" "}
            {t("— ek minute lagega.")}
          </p>
        )}
      </section>

      <footer className="dado-foot">
        <p className="small">
          {t("Powered by Sarvam AI")} · <Link href="/handover">{t("Handover QR sticker")}</Link>
        </p>
        <button
          type="button"
          className="link"
          onClick={() => {
            if (confirm(t("Is phone ka saara data mit jayega. Sample ghar wapas laayein?")))
              void reset();
          }}
        >
          {t("Sab mitao, sample ghar wapas lao")}
        </button>
      </footer>
    </main>
  );
}
