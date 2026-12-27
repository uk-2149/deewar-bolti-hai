"use client";

import Link from "next/link";
import { useState } from "react";
import { AskPanel } from "@/components/ask-panel";
import type { MemoryItem } from "@/lib/home";
import { newId, useHome } from "@/lib/store";

const MEMORY_KINDS: Record<MemoryItem["kind"], string> = {
  main_valve: "Main valve",
  paint_code: "Paint code",
  tile_batch: "Tile batch",
  waterproofing: "Waterproofing",
  other: "Kuch aur",
};

export default function HomePage() {
  const { data, saveError, update, reset } = useHome();
  const [room, setRoom] = useState("");
  const [wallNames, setWallNames] = useState<Record<string, string>>({});
  const [memory, setMemory] = useState<{ kind: MemoryItem["kind"]; label: string; value: string }>({
    kind: "main_valve",
    label: "",
    value: "",
  });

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

  async function addMemory() {
    const value = memory.value.trim();
    const label = memory.label.trim() || MEMORY_KINDS[memory.kind];
    if (!value) return;
    const ok = await update((d) => ({
      ...d,
      memoryItems: [...d.memoryItems, { id: newId("mem"), homeId: d.home.id, kind: memory.kind, label, value }],
    }));
    if (ok) setMemory({ ...memory, label: "", value: "" });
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

      <section className="card">
        <p className="prompt">Ghar ki yaaddaasht</p>
        {data.memoryItems.map((m) => (
          <div key={m.id} className="item">
            <span>
              <strong>{m.label}:</strong> {m.value}
            </span>
            <button
              type="button"
              className="link"
              onClick={() => {
                if (!confirm(`“${m.label}” hata dein?`)) return;
                void update((d) => ({ ...d, memoryItems: d.memoryItems.filter((x) => x.id !== m.id) }));
              }}
            >
              Hatao
            </button>
          </div>
        ))}
        <form
          className="row"
          onSubmit={(e) => {
            e.preventDefault();
            void addMemory();
          }}
        >
          <select
            aria-label="Kis cheez ke baare mein"
            value={memory.kind}
            onChange={(e) => setMemory({ ...memory, kind: e.target.value as MemoryItem["kind"] })}
          >
            {Object.entries(MEMORY_KINDS).map(([kind, name]) => (
              <option key={kind} value={kind}>
                {name}
              </option>
            ))}
          </select>
          <input
            aria-label="Naam"
            placeholder="Naam (optional)"
            maxLength={120}
            value={memory.label}
            onChange={(e) => setMemory({ ...memory, label: e.target.value })}
          />
          <input
            className="grow"
            aria-label="Kya yaad rakhna hai"
            placeholder="Kya yaad rakhna hai?"
            maxLength={500}
            value={memory.value}
            onChange={(e) => setMemory({ ...memory, value: e.target.value })}
          />
          <button className="btn quiet">+ Yaad rakho</button>
        </form>
      </section>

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
