"use client";

import Link from "next/link";
import { useState } from "react";
import { AskPanel } from "@/components/ask-panel";
import { ImportNotice } from "@/components/import-notice";
import { MemoryCard } from "@/components/memory-card";
import { WallTile } from "@/components/wall-tile";
import { newId, useHome } from "@/lib/store";

export default function HomePage() {
  const { data, saveError, update, reset, importState, acceptImport, dismissImport } = useHome();
  const [adding, setAdding] = useState<"wall" | "room" | null>(null);
  const [name, setName] = useState("");
  const [roomId, setRoomId] = useState("");

  if (!data) return <main className="status">Ghar khul raha hai…</main>;
  const missing = data.walls.filter((w) => !w.capturedAt).length;
  const emptyRooms = data.rooms.filter((r) => !data.walls.some((w) => w.roomId === r.id));
  const room = data.rooms.find((r) => r.id === roomId) ?? data.rooms[0];

  function open(what: "wall" | "room", inRoom = roomId) {
    setAdding(what);
    setRoomId(inRoom);
    setName("");
  }

  async function add() {
    const value = name.trim();
    if (!value) return;
    if (adding === "room") {
      const id = newId("room");
      const ok = await update((d) => ({ ...d, rooms: [...d.rooms, { id, homeId: d.home.id, name: value }] }));
      if (ok) open("wall", id); // a room is only useful once it has a wall
      return;
    }
    if (!room) return;
    const ok = await update((d) => ({
      ...d,
      walls: [
        ...d.walls,
        { id: newId("wall"), roomId: room.id, name: value, widthCm: 360, heightCm: 300, anchors: [] },
      ],
    }));
    if (ok) setAdding(null);
  }

  return (
    <main>
      <header className="hero">
        <h1 lang="hi">दीवार बोलती है</h1>
        <p>Yahan likhna mana hai. Bolna nahi.</p>
      </header>
      {saveError && <div className="error">{saveError}</div>}
      <ImportNotice
        pending={importState.pending}
        adopted={importState.adopted}
        error={importState.error}
        onAccept={() => void acceptImport()}
        onDismiss={dismissImport}
      />

      <AskPanel
        data={data}
        wallId={null}
        tapCm={null}
        examples={["Main valve kahan hai?", "Paint code kya hai?"]}
      />

      <section>
        <div className="heading">
          <h2>{data.home.name}</h2>
          {missing > 0 && <b>{missing} photo baaki</b>}
        </div>
        {missing > 0 && <p className="lead">Eent dikh rahi hai? Plaster se pehle photo le lo.</p>}
        <div className="tiles">
          {data.walls.map((w, i) => (
            <WallTile
              key={w.id}
              wall={w}
              index={i}
              room={data.rooms.find((r) => r.id === w.roomId)?.name ?? ""}
            />
          ))}
          {emptyRooms.map((r) => (
            <button key={r.id} type="button" className="wall-tile empty" onClick={() => open("wall", r.id)}>
              <strong>{r.name}</strong>
              <b>+ Pehli deewar</b>
            </button>
          ))}
        </div>

        {adding ? (
          <form
            className="paper"
            onSubmit={(e) => {
              e.preventDefault();
              void add();
            }}
          >
            {adding === "wall" && (
              <label className="field">
                Kaunsa kamra?
                <select value={room?.id ?? ""} onChange={(e) => setRoomId(e.target.value)}>
                  {data.rooms.map((r) => (
                    <option key={r.id} value={r.id}>
                      {r.name}
                    </option>
                  ))}
                </select>
              </label>
            )}
            <label className="field">
              {adding === "wall" ? "Deewar ka naam" : "Kamre ka naam"}
              <input
                key={adding}
                autoFocus
                placeholder={adding === "wall" ? "Jaise “Bed ke peeche wali”" : "Jaise “Kitchen”"}
                maxLength={120}
                value={name}
                onChange={(e) => setName(e.target.value)}
              />
            </label>
            <div className="row fill">
              <button className="btn" disabled={!name.trim()}>
                Jodo
              </button>
              <button type="button" className="btn quiet" onClick={() => setAdding(null)}>
                Rehne do
              </button>
            </div>
          </form>
        ) : (
          <div className="row fill">
            {data.rooms.length > 0 && (
              <button type="button" className="btn dashed" onClick={() => open("wall")}>
                + Deewar
              </button>
            )}
            <button type="button" className="btn dashed" onClick={() => open("room")}>
              + Kamra
            </button>
          </div>
        )}
      </section>

      <MemoryCard data={data} update={update} />

      <footer className="dado-foot">
        <p className="small">Powered by Sarvam AI · <Link href="/handover">Handover QR sticker</Link></p>
        <button
          type="button"
          className="link"
          onClick={() => {
            if (
              confirm("Is phone ki saari photo, awaaz aur nishaan mit jayenge. Sample ghar wapas laayein?")
            ) {
              void reset();
            }
          }}
        >
          Sab mitao, sample ghar wapas lao
        </button>
      </footer>
    </main>
  );
}
