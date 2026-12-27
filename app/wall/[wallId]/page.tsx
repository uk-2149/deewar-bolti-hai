"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { useState } from "react";
import { AskPanel } from "@/components/ask-panel";
import { VoiceNoteCard } from "@/components/voice-note";
import { WallView } from "@/components/wall-view";
import type { Point } from "@/lib/home";
import { useHome } from "@/lib/store";

export default function WallPage() {
  const { wallId } = useParams<{ wallId: string }>();
  const { data, saveError } = useHome();
  const [tapCm, setTapCm] = useState<Point | null>(null);
  const [showZones, setShowZones] = useState(true);

  if (!data) return <main className="status">Deewar khul rahi hai…</main>;
  const wall = data.walls.find((w) => w.id === wallId);
  if (!wall) {
    return (
      <main>
        <p>Yeh deewar nahi mili.</p>
        <Link href="/">← Ghar</Link>
      </main>
    );
  }
  const room = data.rooms.find((r) => r.id === wall.roomId);
  const notes = data.voiceNotes.filter((n) => n.wallId === wall.id);

  return (
    <main>
      <Link href="/">← Ghar</Link>
      <h1>{wall.name}</h1>
      <p className="sub">{room?.name}</p>
      {saveError && <div className="error">{saveError}</div>}

      <section className="card">
        <WallView wall={wall} data={data} showZones={showZones} tapCm={tapCm} onTap={setTapCm} />
        <p className="status">
          {tapCm
            ? "Jagah chun li. Ab poochho: “Yahan TV laga sakta hoon?”"
            : "Jahan drill karna hai, photo pe wahan tap karo."}
        </p>
        <p className="status small">
          Lal = pipe/wire + kam se kam 10 cm margin. Hara = khali mark kiya hua. Baaki jagah ka pata
          nahi. Yeh andaaza hai, guarantee nahi.
        </p>
        <div className="row">
          <button type="button" className="btn quiet" onClick={() => setShowZones(!showZones)}>
            {showZones ? "Zones chhupao" : "Zones dikhao"}
          </button>
          {tapCm && (
            <button type="button" className="btn quiet" onClick={() => setTapCm(null)}>
              Nishaan hatao
            </button>
          )}
          <Link className="btn quiet" href={`/wall/${wall.id}/mark`}>
            Pipe/wire mark karo
          </Link>
          <Link className="btn quiet" href={`/wall/${wall.id}/capture`}>
            Photo aur awaaz
          </Link>
        </div>
      </section>

      <AskPanel
        data={data}
        wallId={wall.id}
        tapCm={tapCm}
        examples={["Yahan TV laga sakta hoon?", "Pipe kahan hai?"]}
        onAnswer={() => setShowZones(true)}
      />

      {notes.length > 0 && (
        <section className="card">
          <p className="prompt">Mistri ne kya bola tha</p>
          {notes.map((n) => (
            <VoiceNoteCard key={n.id} note={n} />
          ))}
        </section>
      )}
    </main>
  );
}
