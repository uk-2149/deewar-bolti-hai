"use client";

import Link from "next/link";
import { useState } from "react";
import { Guard, TopBar } from "@/components/app-shell";
import type { HomeData } from "@/lib/home";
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
  const { app, saveError, updateApp, reset } = useApp();
  const [name, setName] = useState("");
  const [adding, setAdding] = useState(false);

  if (!app) return <main className="status">Ghar khul raha hai…</main>;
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
        <h1>{demo ? "Demo ghar" : "Mere ghar"}</h1>
        <p>
          {demo
            ? "Ye sample ghar hai — kholo, deewar se poochho, drill ka jawab suno."
            : "Har ghar ki apni yaaddaasht. Kamra jodo, deewar jodo, mistri ki awaaz save karo."}
        </p>
      </header>
      {saveError && <div className="error">{saveError}</div>}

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
                <div className="bricks" />
                <span className="wall-tile-text">
                  <span className="small">
                    {h.home.isDemo ? "Demo ghar" : "Mera ghar"} · {h.rooms.length} kamre ·{" "}
                    {h.walls.length} deewarein
                  </span>
                  <strong>{h.home.name}</strong>
                  <b>{missing > 0 ? `${missing} photo baaki →` : "Kholo →"}</b>
                </span>
              </Link>
            );
          })}
        </div>

        {!demo &&
          (adding ? (
            <form className="paper" onSubmit={addHome}>
              <label className="field">
                Ghar ka naam
                <input
                  autoFocus
                  placeholder="Jaise “Top floor”, “Maa ka ghar”"
                  maxLength={120}
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                />
              </label>
              <div className="row fill">
                <button className="btn" disabled={!name.trim()}>
                  Ghar jodo
                </button>
                <button type="button" className="btn quiet" onClick={() => setAdding(false)}>
                  Rehne do
                </button>
              </div>
            </form>
          ) : (
            <div className="row fill">
              <button type="button" className="btn dashed" onClick={() => setAdding(true)}>
                + Naya ghar
              </button>
            </div>
          ))}
        {demo && (
          <p className="lead">
            Apna ghar banana hai? <Link href="/signup">Account banao</Link> — ek minute lagega.
          </p>
        )}
      </section>

      <footer className="dado-foot">
        <p className="small">
          Powered by Sarvam AI · <Link href="/handover">Handover QR sticker</Link>
        </p>
        <button
          type="button"
          className="link"
          onClick={() => {
            if (confirm("Is phone ka saara data mit jayega. Sample ghar wapas laayein?"))
              void reset();
          }}
        >
          Sab mitao, sample ghar wapas lao
        </button>
      </footer>
    </main>
  );
}
