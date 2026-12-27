"use client";

import Link from "next/link";
import { useState } from "react";
import { AskPanel } from "@/components/ask-panel";
import { MemoryCard } from "@/components/memory-card";
import { newId, useHome } from "@/lib/store";

export default function HomePage() {
  const { data, saveError, update, reset } = useHome();
  const [room, setRoom] = useState("");
  const [wallNames, setWallNames] = useState<Record<string, string>>({});

  if (!data) return <main className="status">Ghar khul raha hai…</main>;
  const missing = data.walls.filter((w) => !w.capturedAt).length;

  async function addRoom() {
    const name = room.trim();
    if (!name) return;
    const ok = await update((d) => ({
      ...d,
      rooms: [...d.rooms, { id: newId("room"), homeId: d.home.id, name }],
    }));
    if (ok) setRoom("");
  }

  async function addWall(roomId: string) {
    const name = wallNames[roomId]?.trim();
    if (!name) return;
    const ok = await update((d) => ({
      ...d,
      walls: [...d.walls, { id: newId("wall"), roomId, name, widthCm: 360, heightCm: 300, anchors: [] }],
    }));
    if (ok) setWallNames((names) => ({ ...names, [roomId]: "" }));
  }

  return (
    <main>
      <h1>Deewar Bolti Hai</h1>
      <p className="sub">
        Plaster se pehle deewar ki photo lo, mistri se uski bhasha mein samjhao — ghar hamesha yaad
        rakhega. Powered by Sarvam AI.
      </p>
      {saveError && <div className="error">{saveError}</div>}

      <section className="card">
        <p className="prompt">{data.home.name}</p>
        {missing > 0 && (
          <p className="missing">⚠ {missing} deewar ki photo baaki hai — plaster se pehle le lo.</p>
        )}
        {data.rooms.map((r) => (
          <div key={r.id} className="room">
            <h2>{r.name}</h2>
            {data.walls
              .filter((w) => w.roomId === r.id)
              .map((w) => (
                <Link
                  key={w.id}
                  className="wall-link"
                  href={w.capturedAt ? `/wall/${w.id}` : `/wall/${w.id}/capture`}
                >
                  <span>{w.name}</span>
                  <span className={w.capturedAt ? "done" : "missing"}>
                    {w.capturedAt ? "Poochho →" : "⚠ Photo baaki"}
                  </span>
                </Link>
              ))}
            <form
              className="row"
              onSubmit={(e) => {
                e.preventDefault();
                void addWall(r.id);
              }}
            >
              <input
                className="grow"
                aria-label={`${r.name} mein nayi deewar`}
                placeholder="Nayi deewar"
                maxLength={120}
                value={wallNames[r.id] ?? ""}
                onChange={(e) => setWallNames({ ...wallNames, [r.id]: e.target.value })}
              />
              <button className="btn quiet">+ Deewar</button>
            </form>
          </div>
        ))}
        <form
          className="row room"
          onSubmit={(e) => {
            e.preventDefault();
            void addRoom();
          }}
        >
          <input
            className="grow"
            aria-label="Naya kamra"
            placeholder="Naya kamra"
            maxLength={120}
            value={room}
            onChange={(e) => setRoom(e.target.value)}
          />
          <button className="btn quiet">+ Kamra</button>
        </form>
      </section>

      <AskPanel
        data={data}
        wallId={null}
        tapCm={null}
        examples={["Main valve kahan hai?", "Paint code kya hai?"]}
      />

      <MemoryCard data={data} update={update} />

      <button
        type="button"
        className="link"
        onClick={() => {
          if (confirm("Is phone ki saari photo, awaaz aur nishaan mit jayenge. Sample ghar wapas laayein?")) {
            void reset();
          }
        }}
      >
        Sab mitao, sample ghar wapas lao
      </button>
    </main>
  );
}
